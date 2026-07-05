import type { OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Injectable, Logger } from '@nestjs/common';

interface CacheEntry {
  value: unknown;
  expiresAt: number;
}

interface RedisClient {
  get(key: string): Promise<string | null>;
  setex(key: string, ttl: number, value: string): Promise<void>;
  del(...keys: string[]): Promise<void>;
  exists(key: string): Promise<number>;
  keys(pattern: string): Promise<string[]>;
  on(event: string, callback: (...args: unknown[]) => void): void;
  disconnect(): void;
}

/**
 * 缓存服务 —— 支持内存缓存和 Redis 缓存
 *
 * 开发环境使用内存缓存，生产环境使用 Redis
 * 通过环境变量 REDIS_URL 配置 Redis 连接
 */
@Injectable()
export class CacheService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(CacheService.name);
  private readonly memoryCache = new Map<string, CacheEntry>();
  private cleanupInterval: NodeJS.Timeout | null = null;
  private redisClient: RedisClient | null = null;
  private useRedis: boolean;

  constructor() {
    this.useRedis = !!process.env.REDIS_URL;
  }

  async onModuleInit() {
    if (this.useRedis) {
      await this.initRedis();
    } else {
      // 每分钟清理过期缓存（仅内存模式）
      this.cleanupInterval = setInterval(() => {
        this.cleanup();
      }, 60 * 1000);
    }

    this.logger.log(`缓存服务已初始化 (${this.useRedis ? 'Redis' : '内存'})`);
  }

  onModuleDestroy() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    this.memoryCache.clear();

    if (this.redisClient) {
      try {
        this.redisClient.disconnect();
      } catch {
        // 忽略断开连接错误
      }
    }
  }

  /**
   * 初始化 Redis 连接
   */
  private async initRedis(): Promise<void> {
    try {
      // 动态导入 ioredis
      const Redis = await import('ioredis').then((m) => m.default);
      this.redisClient = new Redis(
        process.env.REDIS_URL || 'redis://localhost:6379'
      ) as unknown as RedisClient;

      this.redisClient.on('connect', () => {
        this.logger.log('Redis 连接成功');
      });

      this.redisClient.on('error', (err: unknown) => {
        this.logger.error('Redis 连接错误', err instanceof Error ? err.message : String(err));
      });
    } catch (err) {
      this.logger.warn('Redis 初始化失败，回退到内存缓存', err);
      this.useRedis = false;
    }
  }

  /**
   * 获取缓存
   */
  async get<T>(key: string): Promise<T | null> {
    if (this.useRedis && this.redisClient) {
      try {
        const value = await (
          this.redisClient as { get: (key: string) => Promise<string | null> }
        ).get(key);
        if (!value) return null;
        return JSON.parse(value) as T;
      } catch (err) {
        this.logger.error('Redis GET 错误', err);
        return null;
      }
    }

    // 内存缓存
    const entry = this.memoryCache.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.memoryCache.delete(key);
      return null;
    }

    return entry.value as T;
  }

  /**
   * 设置缓存
   */
  async set(key: string, value: unknown, ttlSeconds = 300): Promise<void> {
    if (this.useRedis && this.redisClient) {
      try {
        const serialized = JSON.stringify(value);
        await (
          this.redisClient as { setex: (key: string, ttl: number, value: string) => Promise<void> }
        ).setex(key, ttlSeconds, serialized);
        return;
      } catch (err) {
        this.logger.error('Redis SET 错误', err);
      }
    }

    // 内存缓存
    this.memoryCache.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }

  /**
   * 删除缓存
   */
  async del(key: string): Promise<void> {
    if (this.useRedis && this.redisClient) {
      try {
        await (this.redisClient as { del: (key: string) => Promise<void> }).del(key);
        return;
      } catch (err) {
        this.logger.error('Redis DEL 错误', err);
      }
    }

    this.memoryCache.delete(key);
  }

  /**
   * 按前缀删除缓存
   */
  async delByPrefix(prefix: string): Promise<number> {
    if (this.useRedis && this.redisClient) {
      try {
        const keys = await (
          this.redisClient as { keys: (pattern: string) => Promise<string[]> }
        ).keys(`${prefix}*`);
        if (keys.length > 0) {
          await (this.redisClient as { del: (...keys: string[]) => Promise<void> }).del(...keys);
        }
        return keys.length;
      } catch (err) {
        this.logger.error('Redis DELBYPREFIX 错误', err);
        return 0;
      }
    }

    // 内存缓存
    let count = 0;
    for (const key of this.memoryCache.keys()) {
      if (key.startsWith(prefix)) {
        this.memoryCache.delete(key);
        count++;
      }
    }
    return count;
  }

  /**
   * 检查缓存是否存在
   */
  async has(key: string): Promise<boolean> {
    if (this.useRedis && this.redisClient) {
      try {
        const exists = await (
          this.redisClient as { exists: (key: string) => Promise<number> }
        ).exists(key);
        return exists === 1;
      } catch (err) {
        this.logger.error('Redis EXISTS 错误', err);
        return false;
      }
    }

    // 内存缓存
    const entry = this.memoryCache.get(key);
    if (!entry) return false;

    if (Date.now() > entry.expiresAt) {
      this.memoryCache.delete(key);
      return false;
    }

    return true;
  }

  /**
   * 获取或设置缓存（缓存穿透保护）
   */
  async getOrSet<T>(key: string, factory: () => Promise<T>, ttlSeconds = 300): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;

    const value = await factory();
    await this.set(key, value, ttlSeconds);
    return value;
  }

  /**
   * 清理过期缓存（仅内存模式）
   */
  private cleanup(): void {
    const now = Date.now();
    let cleaned = 0;

    for (const [key, entry] of this.memoryCache.entries()) {
      if (now > entry.expiresAt) {
        this.memoryCache.delete(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      this.logger.debug(`清理过期缓存: ${cleaned} 个`);
    }
  }

  /**
   * 获取缓存统计
   */
  getStats(): { type: string; size: number; keys?: string[] } {
    return {
      type: this.useRedis ? 'redis' : 'memory',
      size: this.memoryCache.size,
      keys: this.useRedis ? undefined : Array.from(this.memoryCache.keys()),
    };
  }
}
