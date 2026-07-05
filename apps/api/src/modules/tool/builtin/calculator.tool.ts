import { Injectable } from '@nestjs/common';

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (params: Record<string, unknown>) => Promise<unknown>;
}

/**
 * 数学计算工具 —— 支持基本数学表达式求值
 */
@Injectable()
export class CalculatorTool implements ToolDefinition {
  name = 'calculator';
  description = '数学计算工具，支持加减乘除、幂运算、三角函数等';
  parameters = {
    type: 'object',
    properties: {
      expression: {
        type: 'string',
        description: '数学表达式，如 "2 + 3 * 4", "Math.sqrt(16)", "Math.sin(Math.PI/2)"',
      },
    },
    required: ['expression'],
  };

  async execute(params: Record<string, unknown>): Promise<unknown> {
    const expression = params.expression as string;

    if (!expression) {
      throw new Error('缺少参数: expression');
    }

    // 安全检查 —— 只允许数学相关操作
    const sanitized = expression.replace(/[^0-9+\-*/().,%^eE\s]|Math\.\w+/g, '');
    if (sanitized !== expression && !expression.startsWith('Math.')) {
      throw new Error('表达式包含不允许的字符');
    }

    try {
      // 使用 Function 构造器在受限环境中执行
      const allowedMath = {
        abs: Math.abs,
        ceil: Math.ceil,
        floor: Math.floor,
        round: Math.round,
        sqrt: Math.sqrt,
        pow: Math.pow,
        sin: Math.sin,
        cos: Math.cos,
        tan: Math.tan,
        log: Math.log,
        log10: Math.log10,
        log2: Math.log2,
        max: Math.max,
        min: Math.min,
        PI: Math.PI,
        E: Math.E,
        random: Math.random,
      };

      const fn = new Function(...Object.keys(allowedMath), `return ${expression}`);
      const result = fn(...Object.values(allowedMath));

      return {
        expression,
        result,
        type: typeof result,
      };
    } catch (error: any) {
      throw new Error(`计算失败: ${error.message}`);
    }
  }
}
