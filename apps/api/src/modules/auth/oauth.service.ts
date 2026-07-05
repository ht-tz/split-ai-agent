import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { JwtService } from '@nestjs/jwt';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../../core/prisma/prisma.service';
import { oauthConfig } from '@ai/config';

export interface OAuthUser {
  provider: string;
  providerAccountId: string;
  email: string;
  name?: string;
  avatar?: string;
  accessToken: string;
  refreshToken?: string;
}

@Injectable()
export class OAuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService
  ) {}

  /**
   * 处理 GitHub OAuth 回调
   */
  async handleGitHubCallback(code: string) {
    return this.handleOAuthCallback('github', code);
  }

  /**
   * 处理 Google OAuth 回调
   */
  async handleGoogleCallback(code: string) {
    return this.handleOAuthCallback('google', code);
  }

  /**
   * 统一 OAuth 回调处理
   */
  async handleOAuthCallback(provider: string, code: string) {
    // 1. 用 code 换取 access_token
    const accessToken = await this.exchangeCodeForToken(provider, code);

    // 2. 获取用户信息
    const oauthUser = await this.getOAuthUser(provider, accessToken);

    // 3. 查找或创建用户
    const user = await this.findOrCreateUser(provider, oauthUser);

    // 4. 生成 JWT
    const tokens = await this.generateTokens(user.id, user.email, user.role);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        role: user.role,
      },
      ...tokens,
    };
  }

  /**
   * 用授权码换取 access_token
   */
  private async exchangeCodeForToken(provider: string, code: string): Promise<string> {
    const config = this.getProviderConfig(provider);

    const tokenUrl = this.getTokenUrl(provider);
    const params = new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      code,
      redirect_uri: config.callbackUrl,
    });

    // GitHub 需要 Accept header
    const headers: Record<string, string> = {
      Accept: 'application/json',
    };

    if (provider === 'google') {
      params.append('grant_type', 'authorization_code');
    }

    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers,
      body: params.toString(),
    });

    if (!response.ok) {
      throw new BadRequestException(`${provider} token exchange failed`);
    }

    const data = await response.json();

    if (data.error) {
      throw new BadRequestException(`${provider} error: ${data.error_description || data.error}`);
    }

    return data.access_token;
  }

  /**
   * 获取 OAuth 用户信息
   */
  private async getOAuthUser(provider: string, accessToken: string): Promise<OAuthUser> {
    switch (provider) {
      case 'github':
        return this.getGitHubUser(accessToken);
      case 'google':
        return this.getGoogleUser(accessToken);
      default:
        throw new BadRequestException(`Unsupported provider: ${provider}`);
    }
  }

  /**
   * 获取 GitHub 用户信息
   */
  private async getGitHubUser(accessToken: string): Promise<OAuthUser> {
    const response = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github.v3+json',
      },
    });

    if (!response.ok) {
      throw new UnauthorizedException('Failed to fetch GitHub user info');
    }

    const data = await response.json();

    // GitHub 可能没有返回邮箱，需要单独获取
    let email = data.email;
    if (!email) {
      const emailsResponse = await fetch('https://api.github.com/user/emails', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/vnd.github.v3+json',
        },
      });

      if (emailsResponse.ok) {
        const emails = await emailsResponse.json();
        const primaryEmail = emails.find((e: any) => e.primary && e.verified);
        email = primaryEmail?.email || emails[0]?.email;
      }
    }

    if (!email) {
      throw new UnauthorizedException('Unable to get email from GitHub');
    }

    return {
      provider: 'github',
      providerAccountId: String(data.id),
      email,
      name: data.name || data.login,
      avatar: data.avatar_url,
      accessToken,
    };
  }

  /**
   * 获取 Google 用户信息
   */
  private async getGoogleUser(accessToken: string): Promise<OAuthUser> {
    const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new UnauthorizedException('Failed to fetch Google user info');
    }

    const data = await response.json();

    if (!data.email) {
      throw new UnauthorizedException('Unable to get email from Google');
    }

    return {
      provider: 'google',
      providerAccountId: data.id,
      email: data.email,
      name: data.name,
      avatar: data.picture,
      accessToken,
    };
  }

  /**
   * 查找或创建用户
   */
  async findOrCreateUser(provider: string, oauthUser: OAuthUser) {
    // 1. 先通过 OAuth 账户查找
    const existingOAuth = await this.prisma.oAuthAccount.findUnique({
      where: {
        provider_providerAccountId: {
          provider,
          providerAccountId: oauthUser.providerAccountId,
        },
      },
      include: { user: true },
    });

    if (existingOAuth) {
      // 更新 access_token
      await this.prisma.oAuthAccount.update({
        where: { id: existingOAuth.id },
        data: {
          accessToken: oauthUser.accessToken,
          refreshToken: oauthUser.refreshToken,
        },
      });
      return existingOAuth.user;
    }

    // 2. 通过邮箱查找现有用户
    const existingUser = await this.prisma.user.findUnique({
      where: { email: oauthUser.email },
    });

    if (existingUser) {
      // 关联 OAuth 账户到现有用户
      await this.prisma.oAuthAccount.create({
        data: {
          provider,
          providerAccountId: oauthUser.providerAccountId,
          userId: existingUser.id,
          accessToken: oauthUser.accessToken,
          refreshToken: oauthUser.refreshToken,
        },
      });
      return existingUser;
    }

    // 3. 创建新用户
    const newUser = await this.prisma.user.create({
      data: {
        email: oauthUser.email,
        name: oauthUser.name,
        avatar: oauthUser.avatar,
        password: '', // OAuth 用户不需要密码
        oauthAccounts: {
          create: {
            provider,
            providerAccountId: oauthUser.providerAccountId,
            accessToken: oauthUser.accessToken,
            refreshToken: oauthUser.refreshToken,
          },
        },
      },
    });

    return newUser;
  }

  /**
   * 生成 JWT tokens
   */
  private async generateTokens(userId: string, email: string, role: string) {
    const payload = { sub: userId, email, role };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload),
      this.jwtService.signAsync(payload, {
        expiresIn: '30d',
      }),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }

  /**
   * 获取提供商配置
   */
  private getProviderConfig(provider: string) {
    switch (provider) {
      case 'github':
        return oauthConfig.github;
      case 'google':
        return oauthConfig.google;
      default:
        throw new BadRequestException(`Unsupported provider: ${provider}`);
    }
  }

  /**
   * 获取 token 交换 URL
   */
  private getTokenUrl(provider: string): string {
    switch (provider) {
      case 'github':
        return 'https://github.com/login/oauth/access_token';
      case 'google':
        return 'https://oauth2.googleapis.com/token';
      default:
        throw new BadRequestException(`Unsupported provider: ${provider}`);
    }
  }

  /**
   * 获取 OAuth 授权 URL
   */
  getAuthorizationUrl(provider: string): string {
    const config = this.getProviderConfig(provider);

    switch (provider) {
      case 'github':
        return `https://github.com/login/oauth/authorize?client_id=${config.clientId}&redirect_uri=${encodeURIComponent(config.callbackUrl)}&scope=user:email`;
      case 'google':
        return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${config.clientId}&redirect_uri=${encodeURIComponent(config.callbackUrl)}&response_type=code&scope=email%20profile`;
      default:
        throw new BadRequestException(`Unsupported provider: ${provider}`);
    }
  }
}
