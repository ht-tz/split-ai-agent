import type { NestMiddleware } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';

/**
 * CORS 中间件 —— 跨域资源共享配置
 */
@Injectable()
export class CorsMiddleware implements NestMiddleware {
  private readonly allowedOrigins: string[];
  private readonly allowedMethods = 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS';
  private readonly allowedHeaders = 'Content-Type,Accept,Authorization,X-Request-ID';
  private readonly maxAge = 86400; // 24 小时

  constructor() {
    const origins = process.env.CORS_ORIGINS || '*';
    this.allowedOrigins = origins.split(',').map((o) => o.trim());
  }

  use(req: Request, res: Response, next: NextFunction): void {
    const origin = req.headers.origin;

    // 设置 CORS 头
    if (origin && this.isOriginAllowed(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
    } else if (this.allowedOrigins.includes('*')) {
      res.setHeader('Access-Control-Allow-Origin', '*');
    }

    res.setHeader('Access-Control-Allow-Methods', this.allowedMethods);
    res.setHeader('Access-Control-Allow-Headers', this.allowedHeaders);
    res.setHeader('Access-Control-Max-Age', String(this.maxAge));
    res.setHeader('Access-Control-Allow-Credentials', 'true');

    // 处理预检请求
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }

    next();
  }

  private isOriginAllowed(origin: string): boolean {
    return this.allowedOrigins.some((allowed) => {
      if (allowed === '*') return true;
      if (allowed.startsWith('*.')) {
        const domain = allowed.slice(2);
        return origin.endsWith(domain);
      }
      return origin === allowed;
    });
  }
}
