import type { Provider } from '@nestjs/common';
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { OAuthService } from './oauth.service';
import { EmailService } from './email.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy';
import { jwtConfig, oauthConfig } from '@ai/config';

// 仅在配置了 OAuth 凭据时才注册 Strategy
const oauthProviders: Provider[] = [];

if (oauthConfig.github.clientId && oauthConfig.github.clientSecret) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { GitHubStrategy } = require('./strategies/github.strategy');
  oauthProviders.push(GitHubStrategy);
}

if (oauthConfig.google.clientId && oauthConfig.google.clientSecret) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { GoogleStrategy } = require('./strategies/google.strategy');
  oauthProviders.push(GoogleStrategy);
}

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: jwtConfig.secret,
      signOptions: { expiresIn: jwtConfig.expiresIn },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, OAuthService, EmailService, JwtStrategy, ...oauthProviders],
  exports: [AuthService, OAuthService, EmailService],
})
export class AuthModule {}
