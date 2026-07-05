import type { NestMiddleware} from '@nestjs/common';
import { Injectable, BadRequestException } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';

/**
 * 输入验证中间件 —— 防御 XSS、SQL 注入等常见攻击
 */
@Injectable()
export class InputValidatorMiddleware implements NestMiddleware {
  private readonly xssPatterns = [
    /<script\b[^>]*>[\s\S]*?<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /data:text\/html/gi,
  ];

  private readonly sqlInjectionPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|ALTER|CREATE|EXEC)\b.*\b(FROM|INTO|SET|WHERE|TABLE|DATABASE)\b)/gi,
    /(--|\/\*|\*\/|;.*\b(DROP|DELETE|UPDATE)\b)/gi,
    /(\bOR\b\s+\b\d+\b\s*=\s*\b\d+\b)/gi,
  ];

  use(req: Request, _res: Response, next: NextFunction): void {
    // 验证请求体
    if (req.body && typeof req.body === 'object') {
      this.validateObject(req.body, 'body');
    }

    // 验证查询参数
    if (req.query && typeof req.query === 'object') {
      this.validateObject(req.query, 'query');
    }

    // 验证路径参数
    if (req.params && typeof req.params === 'object') {
      this.validateObject(req.params, 'params');
    }

    next();
  }

  private validateObject(obj: Record<string, unknown>, source: string): void {
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'string') {
        this.validateString(value, `${source}.${key}`);
      } else if (typeof value === 'object' && value !== null) {
        this.validateObject(value as Record<string, unknown>, `${source}.${key}`);
      }
    }
  }

  private validateString(value: string, path: string): void {
    // 检查 XSS
    for (const pattern of this.xssPatterns) {
      if (pattern.test(value)) {
        throw new BadRequestException({
          message: '检测到潜在的 XSS 攻击',
          field: path,
        });
      }
    }

    // 检查 SQL 注入
    for (const pattern of this.sqlInjectionPatterns) {
      if (pattern.test(value)) {
        throw new BadRequestException({
          message: '检测到潜在的 SQL 注入攻击',
          field: path,
        });
      }
    }
  }
}
