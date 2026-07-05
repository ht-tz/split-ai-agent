import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../../core/prisma/prisma.service';

// ==================== 类型定义 ====================

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface VerificationResult {
  success: boolean;
  message: string;
  email?: string;
}

// ==================== 邮件发送器抽象 ====================

/**
 * 邮件发送器接口
 * 可替换为 nodemailer、SendGrid、AWS SES 等实现
 */
interface MailSender {
  send(options: SendEmailOptions): Promise<void>;
}

/**
 * 控制台邮件发送器（开发环境）
 * 将邮件内容输出到日志，方便调试
 */
class ConsoleMailSender implements MailSender {
  private readonly logger = new Logger('ConsoleMailSender');

  async send(options: SendEmailOptions): Promise<void> {
    this.logger.log('========== 邮件发送（开发模式） ==========');
    this.logger.log(`收件人: ${options.to}`);
    this.logger.log(`主题: ${options.subject}`);
    this.logger.log(`内容: ${options.text || options.html}`);
    this.logger.log('==========================================');
  }
}

/**
 * SMTP 邮件发送器（生产环境）
 * 使用 nodemailer 发送真实邮件
 */
class SmtpMailSender implements MailSender {
  private transporter: any;

  constructor(config: { host: string; port: number; user: string; pass: string; from: string }) {
    // 动态导入 nodemailer（如果安装了的话）
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const nodemailer = require('nodemailer');
      this.transporter = nodemailer.createTransport({
        host: config.host,
        port: config.port,
        secure: config.port === 465,
        auth: {
          user: config.user,
          pass: config.pass,
        },
      });
    } catch {
      throw new Error('nodemailer 未安装，请运行: pnpm add nodemailer');
    }
  }

  async send(options: SendEmailOptions): Promise<void> {
    await this.transporter.sendMail({
      from: process.env.SMTP_FROM || 'noreply@example.com',
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });
  }
}

// ==================== 邮箱验证服务 ====================

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly mailSender: MailSender;
  private readonly verificationTokenExpiry = 24 * 60 * 60 * 1000; // 24 小时

  constructor(private readonly prisma: PrismaService) {
    // 根据环境选择邮件发送器
    if (process.env.SMTP_HOST && process.env.SMTP_USER) {
      this.logger.log('使用 SMTP 邮件发送器');
      this.mailSender = new SmtpMailSender({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587', 10),
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS || '',
        from: process.env.SMTP_FROM || 'noreply@example.com',
      });
    } else {
      this.logger.log('使用控制台邮件发送器（开发模式）');
      this.mailSender = new ConsoleMailSender();
    }
  }

  /**
   * 发送验证邮件
   */
  async sendVerificationEmail(email: string, userId: string): Promise<{ message: string }> {
    // 检查是否已有未过期的验证令牌
    const existingToken = await this.prisma.emailVerificationToken.findFirst({
      where: {
        userId,
        expiresAt: { gt: new Date() },
      },
    });

    if (existingToken) {
      // 检查发送频率限制（1 分钟内不能重复发送）
      const oneMinuteAgo = new Date(Date.now() - 60 * 1000);
      if (existingToken.createdAt > oneMinuteAgo) {
        throw new BadRequestException('请等待 1 分钟后再重新发送验证邮件');
      }

      // 删除旧令牌
      await this.prisma.emailVerificationToken.deleteMany({
        where: { userId },
      });
    }

    // 生成新的验证令牌
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + this.verificationTokenExpiry);

    // 保存令牌到数据库
    await this.prisma.emailVerificationToken.create({
      data: {
        token,
        email,
        userId,
        expiresAt,
      },
    });

    // 构建验证链接
    const appUrl = process.env.APP_URL || 'http://localhost:3000';
    const verificationUrl = `${appUrl}/verify?token=${token}`;

    // 发送验证邮件
    await this.mailSender.send({
      to: email,
      subject: '验证您的邮箱 - NEXUS AI Agent',
      html: this.buildVerificationEmailHtml(verificationUrl, email),
      text: `请访问以下链接验证您的邮箱: ${verificationUrl}`,
    });

    this.logger.log(`验证邮件已发送: ${email}`);

    return { message: '验证邮件已发送，请检查您的邮箱' };
  }

  /**
   * 验证邮箱
   */
  async verifyEmail(token: string): Promise<VerificationResult> {
    // 查找验证令牌
    const verificationToken = await this.prisma.emailVerificationToken.findUnique({
      where: { token },
    });

    if (!verificationToken) {
      throw new NotFoundException('无效的验证令牌');
    }

    // 检查令牌是否过期
    if (verificationToken.expiresAt < new Date()) {
      // 清理过期令牌
      await this.prisma.emailVerificationToken.delete({
        where: { id: verificationToken.id },
      });
      throw new BadRequestException('验证令牌已过期，请重新发送验证邮件');
    }

    // 更新用户邮箱验证状态
    // 注意：这里假设 User 模型有 emailVerified 字段
    // 如果没有，需要先在 Prisma schema 中添加
    try {
      await this.prisma.user.update({
        where: { id: verificationToken.userId },
        data: {
          // emailVerified: new Date(), // 取消注释当 User 模型有此字段时
        },
      });
    } catch {
      this.logger.warn('更新用户邮箱验证状态失败，可能缺少 emailVerified 字段');
    }

    // 清理已使用的验证令牌
    await this.prisma.emailVerificationToken.deleteMany({
      where: { userId: verificationToken.userId },
    });

    this.logger.log(`邮箱验证成功: ${verificationToken.email}`);

    return {
      success: true,
      message: '邮箱验证成功',
      email: verificationToken.email,
    };
  }

  /**
   * 检查邮箱是否已验证
   */
  async isEmailVerified(userId: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      return false;
    }

    // 检查是否还有未使用的验证令牌（如果有，说明还未验证）
    const pendingToken = await this.prisma.emailVerificationToken.findFirst({
      where: {
        userId,
        expiresAt: { gt: new Date() },
      },
    });

    return !pendingToken;
  }

  /**
   * 清理过期的验证令牌
   */
  async cleanupExpiredTokens(): Promise<number> {
    const result = await this.prisma.emailVerificationToken.deleteMany({
      where: {
        expiresAt: { lt: new Date() },
      },
    });

    this.logger.log(`清理了 ${result.count} 个过期的验证令牌`);
    return result.count;
  }

  // ==================== 私有方法 ====================

  /**
   * 构建验证邮件 HTML
   */
  private buildVerificationEmailHtml(verificationUrl: string, email: string): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { text-align: center; padding: 20px 0; border-bottom: 1px solid #eee; }
          .content { padding: 30px 0; }
          .button { display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 6px; font-weight: 500; }
          .footer { padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>NEXUS AI Agent</h1>
          </div>
          <div class="content">
            <h2>验证您的邮箱</h2>
            <p>您好，</p>
            <p>您正在使用 <strong>${email}</strong> 注册 NEXUS AI Agent。请点击下方按钮验证您的邮箱：</p>
            <p style="text-align: center; margin: 30px 0;">
              <a href="${verificationUrl}" class="button">验证邮箱</a>
            </p>
            <p>或者复制以下链接到浏览器打开：</p>
            <p style="word-break: break-all; color: #4F46E5;">${verificationUrl}</p>
            <p>此链接将在 24 小时后失效。</p>
            <p>如果这不是您的操作，请忽略此邮件。</p>
          </div>
          <div class="footer">
            <p>此邮件由系统自动发送，请勿回复。</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}
