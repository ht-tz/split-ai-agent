import type { LoggerService, LogLevel } from '@nestjs/common';
import { Injectable, Optional } from '@nestjs/common';

export interface LogContext {
  [key: string]: unknown;
}

@Injectable()
export class AppLoggerService implements LoggerService {
  private context?: string;
  private logLevels: LogLevel[] = ['error', 'warn', 'log'];

  constructor(@Optional() context?: string) {
    this.context = context || 'Application';
    const envLevel = process.env.LOG_LEVEL || 'info';
    this.logLevels = this.getLogLevels(envLevel);
  }

  setContext(context: string) {
    this.context = context;
  }

  log(message: string, context?: string) {
    if (this.isLogLevelEnabled('log')) {
      this.printMessage('INFO', message, context);
    }
  }

  error(message: string, trace?: string, context?: string) {
    if (this.isLogLevelEnabled('error')) {
      this.printMessage('ERROR', message, context);
      if (trace) {
        console.error(trace);
      }
    }
  }

  warn(message: string, context?: string) {
    if (this.isLogLevelEnabled('warn')) {
      this.printMessage('WARN', message, context);
    }
  }

  debug(message: string, context?: string) {
    if (this.isLogLevelEnabled('debug')) {
      this.printMessage('DEBUG', message, context);
    }
  }

  verbose(message: string, context?: string) {
    if (this.isLogLevelEnabled('verbose')) {
      this.printMessage('TRACE', message, context);
    }
  }

  private printMessage(level: string, message: string, context?: string) {
    const ctx = context || this.context || 'Application';
    const timestamp = new Date().toISOString();

    if (process.env.NODE_ENV === 'production') {
      // 生产环境输出 JSON
      console.log(
        JSON.stringify({
          timestamp,
          level,
          context: ctx,
          message,
        })
      );
    } else {
      // 开发环境输出可读格式
      const color = this.getColor(level);
      console.log(`${color}${timestamp} [${level}]\x1b[0m [${ctx}] ${message}`);
    }
  }

  private getColor(level: string): string {
    switch (level) {
      case 'ERROR':
        return '\x1b[31m'; // 红色
      case 'WARN':
        return '\x1b[33m'; // 黄色
      case 'INFO':
        return '\x1b[32m'; // 绿色
      case 'DEBUG':
        return '\x1b[36m'; // 青色
      case 'TRACE':
        return '\x1b[90m'; // 灰色
      default:
        return '\x1b[0m';
    }
  }

  private isLogLevelEnabled(level: LogLevel): boolean {
    return this.logLevels.includes(level);
  }

  private getLogLevels(envLevel: string): LogLevel[] {
    switch (envLevel) {
      case 'error':
        return ['error'];
      case 'warn':
        return ['error', 'warn'];
      case 'info':
        return ['error', 'warn', 'log'];
      case 'debug':
        return ['error', 'warn', 'log', 'debug'];
      case 'trace':
        return ['error', 'warn', 'log', 'debug', 'verbose'];
      default:
        return ['error', 'warn', 'log'];
    }
  }
}
