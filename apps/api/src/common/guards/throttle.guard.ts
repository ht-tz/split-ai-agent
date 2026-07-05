import type { CanActivate, ExecutionContext} from '@nestjs/common';
import { Injectable, HttpException, HttpStatus } from '@nestjs/common';

interface ThrottleRecord {
  count: number;
  resetTime: number;
}

/**
 * 限流守卫 —— 基于 IP 的请求限流
 */
@Injectable()
export class ThrottleGuard implements CanActivate {
  private readonly store = new Map<string, ThrottleRecord>();
  private readonly limit: number;
  private readonly ttl: number;

  constructor(options?: { limit?: number; ttl?: number }) {
    this.limit = options?.limit ?? 60;
    this.ttl = options?.ttl ?? 60 * 1000; // 默认 60 秒
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const ip = request.ip || request.connection.remoteAddress || 'unknown';
    const key = `throttle:${ip}`;
    const now = Date.now();

    let record = this.store.get(key);

    if (!record || now > record.resetTime) {
      record = { count: 0, resetTime: now + this.ttl };
      this.store.set(key, record);
    }

    record.count++;

    if (record.count > this.limit) {
      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: '请求过于频繁，请稍后再试',
          retryAfter: Math.ceil((record.resetTime - now) / 1000),
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }
}
