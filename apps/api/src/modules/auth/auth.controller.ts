import { Controller, Post, Get, Body, Param, Query, Res, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import type { Response } from 'express';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { AuthService } from './auth.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { OAuthService } from './oauth.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { EmailService } from './email.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { RegisterDto, LoginDto, RefreshDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly oauthService: OAuthService,
    private readonly emailService: EmailService
  ) {}

  @Post('register')
  @ApiOperation({ summary: '用户注册' })
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @ApiOperation({ summary: '用户登录' })
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '获取当前用户信息' })
  async getMe(@CurrentUser('sub') userId: string) {
    return this.authService.getMe(userId);
  }

  @Post('refresh')
  @ApiOperation({ summary: '刷新 Token' })
  async refresh(@Body() dto: RefreshDto) {
    return this.authService.refresh(dto.refreshToken);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '用户登出' })
  async logout() {
    // JWT 是无状态的，客户端删除 Token 即可
    return { message: '已登出' };
  }

  // ==================== OAuth 路由 ====================

  @Get('oauth/:provider')
  @ApiOperation({ summary: 'OAuth 登录重定向' })
  async oauthRedirect(@Param('provider') provider: string, @Res() res: Response) {
    const validProviders = ['github', 'google'];
    if (!validProviders.includes(provider)) {
      return res.status(400).json({ message: `不支持的 OAuth 提供商: ${provider}` });
    }

    const authUrl = this.oauthService.getAuthorizationUrl(provider);
    return res.redirect(authUrl);
  }

  @Get('oauth/:provider/callback')
  @ApiOperation({ summary: 'OAuth 回调处理' })
  async oauthCallback(
    @Param('provider') provider: string,
    @Query('code') code: string,
    @Query('error') error: string,
    @Res() res: Response
  ) {
    // 处理 OAuth 错误
    if (error) {
      const errorDescription = error;
      return res.redirect(
        `${process.env.APP_URL || 'http://localhost:3000'}/login?error=${encodeURIComponent(errorDescription)}`
      );
    }

    if (!code) {
      return res.redirect(
        `${process.env.APP_URL || 'http://localhost:3000'}/login?error=${encodeURIComponent('缺少授权码')}`
      );
    }

    const validProviders = ['github', 'google'];
    if (!validProviders.includes(provider)) {
      return res.redirect(
        `${process.env.APP_URL || 'http://localhost:3000'}/login?error=${encodeURIComponent('不支持的 OAuth 提供商')}`
      );
    }

    try {
      let result;
      if (provider === 'github') {
        result = await this.oauthService.handleGitHubCallback(code);
      } else if (provider === 'google') {
        result = await this.oauthService.handleGoogleCallback(code);
      }

      // 重定向到前端，携带 token
      const params = new URLSearchParams({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      });

      return res.redirect(
        `${process.env.APP_URL || 'http://localhost:3000'}/login/callback?${params.toString()}`
      );
    } catch (err) {
      console.error(`OAuth callback error for ${provider}:`, err);
      return res.redirect(
        `${process.env.APP_URL || 'http://localhost:3000'}/login?error=${encodeURIComponent('OAuth 登录失败，请重试')}`
      );
    }
  }

  @Post('oauth/:provider/token')
  @ApiOperation({ summary: 'OAuth Token 交换（用于前端直接处理）' })
  async oauthTokenExchange(@Param('provider') provider: string, @Body('code') code: string) {
    const validProviders = ['github', 'google'];
    if (!validProviders.includes(provider)) {
      return { message: `不支持的 OAuth 提供商: ${provider}` };
    }

    if (!code) {
      return { message: '缺少授权码' };
    }

    if (provider === 'github') {
      return this.oauthService.handleGitHubCallback(code);
    } else if (provider === 'google') {
      return this.oauthService.handleGoogleCallback(code);
    }
  }

  // ==================== 邮箱验证 ====================

  @Post('send-verification')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '发送验证邮件' })
  async sendVerificationEmail(
    @CurrentUser('sub') userId: string,
    @CurrentUser('email') email: string
  ) {
    return this.emailService.sendVerificationEmail(email, userId);
  }

  @Get('verify-email')
  @ApiOperation({ summary: '验证邮箱' })
  async verifyEmail(@Query('token') token: string) {
    return this.emailService.verifyEmail(token);
  }

  @Get('email-verified')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '检查邮箱是否已验证' })
  async isEmailVerified(@CurrentUser('sub') userId: string) {
    const verified = await this.emailService.isEmailVerified(userId);
    return { verified };
  }
}
