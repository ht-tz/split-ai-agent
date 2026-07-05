import { Injectable, Logger } from '@nestjs/common';
import * as vm from 'vm';

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (params: Record<string, unknown>) => Promise<unknown>;
}

/**
 * 代码执行工具 —— 在 Node.js VM 沙箱中安全执行 JavaScript 代码
 */
@Injectable()
export class CodeRunnerTool implements ToolDefinition {
  private readonly logger = new Logger(CodeRunnerTool.name);

  name = 'code_runner';
  description = '代码执行工具，在安全沙箱中执行 JavaScript 代码并返回结果';
  parameters = {
    type: 'object',
    properties: {
      code: {
        type: 'string',
        description: '要执行的 JavaScript 代码',
      },
      language: {
        type: 'string',
        description: '代码语言，目前支持 "javascript"',
        enum: ['javascript'],
        default: 'javascript',
      },
      timeout: {
        type: 'number',
        description: '执行超时时间（毫秒），默认 5000',
        default: 5000,
      },
    },
    required: ['code'],
  };

  async execute(params: Record<string, unknown>): Promise<unknown> {
    const {
      code,
      language = 'javascript',
      timeout = 5000,
    } = params as {
      code: string;
      language?: string;
      timeout?: number;
    };

    if (!code) {
      throw new Error('缺少参数: code');
    }

    if (language !== 'javascript') {
      throw new Error(`不支持的语言: ${language}，目前仅支持 JavaScript`);
    }

    // 安全检查 —— 禁止危险操作
    const dangerousPatterns = [
      { pattern: /require\s*\(/, name: 'require' },
      { pattern: /import\s*\(/, name: '动态 import' },
      { pattern: /process\./, name: 'process 对象' },
      { pattern: /child_process/, name: 'child_process 模块' },
      { pattern: /\bfs\b/, name: 'fs 模块' },
      { pattern: /exec\s*\(/, name: 'exec 函数' },
      { pattern: /spawn\s*\(/, name: 'spawn 函数' },
      { pattern: /eval\s*\(/, name: 'eval 函数' },
      { pattern: /new\s+Function\s*\(/, name: 'Function 构造器' },
      { pattern: /__dirname/, name: '__dirname' },
      { pattern: /__filename/, name: '__filename' },
      { pattern: /globalThis/, name: 'globalThis' },
      { pattern: /global\./, name: 'global 对象' },
    ];

    for (const { pattern, name } of dangerousPatterns) {
      if (pattern.test(code)) {
        throw new Error(`代码包含不允许的操作: ${name}`);
      }
    }

    this.logger.log(`执行代码: language=${language}, timeout=${timeout}ms`);

    // 收集 console 输出
    const consoleOutput: string[] = [];
    const sandbox = {
      console: {
        log: (...args: unknown[]) => consoleOutput.push(args.map(String).join(' ')),
        warn: (...args: unknown[]) => consoleOutput.push(`[WARN] ${args.map(String).join(' ')}`),
        error: (...args: unknown[]) => consoleOutput.push(`[ERROR] ${args.map(String).join(' ')}`),
        info: (...args: unknown[]) => consoleOutput.push(`[INFO] ${args.map(String).join(' ')}`),
      },
      Math,
      Date,
      JSON,
      parseInt,
      parseFloat,
      isNaN,
      isFinite,
      undefined,
      NaN,
      Infinity,
      Array,
      Object,
      String,
      Number,
      Boolean,
      RegExp,
      Map,
      Set,
      Promise,
      Error,
      TypeError,
      RangeError,
      SyntaxError,
    };

    try {
      const context = vm.createContext(sandbox);

      const result = vm.runInContext(code, context, {
        timeout,
        displayErrors: true,
      });

      // 等待异步结果
      let resolvedResult = result;
      if (result instanceof Promise) {
        resolvedResult = await Promise.race([
          result,
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error(`异步操作超时 (${timeout}ms)`)), timeout)
          ),
        ]);
      }

      return {
        result: resolvedResult !== undefined ? resolvedResult : null,
        console: consoleOutput,
        type: typeof resolvedResult,
      };
    } catch (error: any) {
      if (error.message?.includes('timed out')) {
        throw new Error(`代码执行超时 (${timeout}ms)`);
      }
      throw new Error(`代码执行失败: ${error.message}`);
    }
  }
}
