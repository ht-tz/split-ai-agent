import type { NestMiddleware } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';

/**
 * 请求 ID 中间件 —— 为每个请求生成唯一标识
 */
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    // 优先使用客户端传递的请求 ID
    const requestId =
      (req.headers['x-request-id'] as string) ||
      (req.headers['x-correlation-id'] as string) ||
      randomUUID();

    // 设置到请求对象上
    (req as any).requestId = requestId;

    // 设置到响应头中
    res.setHeader('X-Request-ID', requestId);

    next();
  }
}
