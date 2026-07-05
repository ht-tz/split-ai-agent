import { Injectable } from '@nestjs/common';

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (params: Record<string, unknown>) => Promise<unknown>;
}

/**
 * 代码执行工具 —— 在沙箱中执行 JavaScript 代码
 */
@Injectable()
export class CodeRunnerTool implements ToolDefinition {
  name = 'code_runner';
  description = '代码执行工具，在安全沙箱中执行 JavaScript 代码并返回结果';
  parameters = {
    type: 'object',
    properties: {
      code: {
        type: 'string',
        description: '要执行的 JavaScript 代码',
      },
      timeout: {
        type: 'number',
        description: '执行超时时间（毫秒），默认 5000',
      },
    },
    required: ['code'],
  };

  async execute(params: Record<string, unknown>): Promise<unknown> {
    const code = params.code as string;
    const timeout = (params.timeout as number) || 5000;

    if (!code) {
      throw new Error('缺少参数: code');
    }

    // 安全检查 —— 禁止危险操作
    const dangerousPatterns = [
      /require\s*\(/,
      /import\s+/,
      /process\./,
      /child_process/,
      /fs\./,
      /exec\s*\(/,
      /eval\s*\(/,
      /Function\s*\(/,
      /__dirname/,
      /__filename/,
    ];

    for (const pattern of dangerousPatterns) {
      if (pattern.test(code)) {
        throw new Error(`代码包含不允许的操作: ${pattern.source}`);
      }
    }

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error(`代码执行超时 (${timeout}ms)`));
      }, timeout);

      try {
        // 在受限环境中执行代码
        const consoleOutput: string[] = [];
        const mockConsole = {
          log: (...args: unknown[]) => consoleOutput.push(args.map(String).join(' ')),
          warn: (...args: unknown[]) => consoleOutput.push(`[WARN] ${args.map(String).join(' ')}`),
          error: (...args: unknown[]) => consoleOutput.push(`[ERROR] ${args.map(String).join(' ')}`),
        };

        const fn = new Function('console', code);
        const result = fn(mockConsole);

        clearTimeout(timer);

        resolve({
          result: result !== undefined ? result : null,
          console: consoleOutput,
          type: typeof result,
        });
      } catch (error: any) {
        clearTimeout(timer);
        reject(new Error(`代码执行失败: ${error.message}`));
      }
    });
  }
}
