import { Injectable, Logger } from '@nestjs/common';
import { EventEmitter } from 'events';

/**
 * 事件发射器服务 —— 基于 Node.js EventEmitter 实现应用内事件总线
 */
@Injectable()
export class EventEmitterService {
  private readonly logger = new Logger(EventEmitterService.name);
  private readonly emitter = new EventEmitter();

  constructor() {
    // 提高最大监听器数量，避免内存泄漏警告
    this.emitter.setMaxListeners(50);
  }

  /**
   * 发射事件
   */
  emit(event: string, data?: unknown): boolean {
    this.logger.debug(`发射事件: ${event}`);
    return this.emitter.emit(event, data);
  }

  /**
   * 监听事件
   */
  on(event: string, listener: (...args: unknown[]) => void): this {
    this.emitter.on(event, listener);
    return this;
  }

  /**
   * 监听一次性事件
   */
  once(event: string, listener: (...args: unknown[]) => void): this {
    this.emitter.once(event, listener);
    return this;
  }

  /**
   * 移除监听器
   */
  off(event: string, listener: (...args: unknown[]) => void): this {
    this.emitter.off(event, listener);
    return this;
  }

  /**
   * 移除指定事件的所有监听器
   */
  removeAllListeners(event?: string): this {
    this.emitter.removeAllListeners(event);
    return this;
  }

  /**
   * 获取监听器数量
   */
  listenerCount(event: string): number {
    return this.emitter.listenerCount(event);
  }

  /**
   * 等待事件触发
   */
  waitFor(event: string, timeout?: number): Promise<unknown> {
    return new Promise((resolve, reject) => {
      let timer: NodeJS.Timeout | undefined;

      const handler = (data: unknown) => {
        if (timer) clearTimeout(timer);
        resolve(data);
      };

      this.emitter.once(event, handler);

      if (timeout) {
        timer = setTimeout(() => {
          this.emitter.off(event, handler);
          reject(new Error(`等待事件 ${event} 超时 (${timeout}ms)`));
        }, timeout);
      }
    });
  }
}
