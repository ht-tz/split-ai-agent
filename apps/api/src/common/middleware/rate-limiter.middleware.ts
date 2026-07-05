import type { NestMiddleware} from '@nestjs/common';
import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';

interface RateLimitRecord {
  tokens: number;
  lastRefill: number;
}

/**
 * 限流中间件 —— 基于令牌桶算法的请求限流
 */
@Injectable()
export class RateLimiterMiddleware implements NestMiddleware {
  private readonly store = new Map<string, RateLimitRecord>();
  private readonly maxTokens: number;
  private readonly refillRate: number; // 每秒补充的令牌数
  private readonly refillInterval: number;

  constructor(options?: { maxTokens?: number; refillRate?: number }) {
    this.maxTokens = options?.maxTokens ?? 100;
    this.refillRate = options?.refillRate ?? 10;
    this.refillInterval = 1000; // 每秒检查一次
  }

  use(req: Request, res: Response, next: NextFunction): void {
    const ip = req.ip || req.connection.remoteAddress || 'unknown';
    const key = `ratelimit:${ip}`;
    const now = Date.now();

    let record = this.store.get(key);

    if (!record) {
      record = { tokens: this.maxTokens, lastRefill: now };
      this.store.set(key, record);
    }

    // 补充令牌
    const elapsed = now - record.lastRefill;
    const tokensToAdd = Math.floor(elapsed / this.refillInterval) * this.refillRate;
    record.tokens = Math.min(this.maxTokens, record.tokens + tokensToAdd);
    record.lastRefill = now;

    // 检查是否有足够的令牌
    if (record.tokens <= 0) {
      const retryAfter = Math.ceil(this.refillInterval / this.refillRate);
      res.setHeader('Retry-After', String(retryAfter));
      res.setHeader('X-RateLimit-Limit', String(this.maxTokens));
      res.setHeader('X-RateLimit-Remaining', '0');

      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: '请求频率超限，请稍后再试',
          retryAfter,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // 消耗一个令牌
    record.tokens--;

    // 设置限流响应头
    res.setHeader('X-RateLimit-Limit', String(this.maxTokens));
    res.setHeader('X-RateLimit-Remaining', String(record.tokens));

    next();
  }
}
