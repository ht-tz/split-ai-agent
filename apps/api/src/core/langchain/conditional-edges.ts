import { Logger } from '@nestjs/common';

export type EdgeCondition = (state: Record<string, unknown>) => boolean;
export type RouteFunction = (state: Record<string, unknown>) => string;

/**
 * 条件边定义工具
 */
export class ConditionalEdges {
  private readonly logger = new Logger(ConditionalEdges.name);

  /**
   * 创建基于字段值的条件
   */
  static fieldEquals(field: string, value: unknown): EdgeCondition {
    return (state) => state[field] === value;
  }

  /**
   * 创建基于字段包含的条件
   */
  static fieldContains(field: string, substring: string): EdgeCondition {
    return (state) => {
      const val = state[field];
      return typeof val === 'string' && val.includes(substring);
    };
  }

  /**
   * 创建基于字段大于阈值的条件
   */
  static fieldGreaterThan(field: string, threshold: number): EdgeCondition {
    return (state) => {
      const val = state[field];
      return typeof val === 'number' && val > threshold;
    };
  }

  /**
   * 组合条件 —— AND
   */
  static and(...conditions: EdgeCondition[]): EdgeCondition {
    return (state) => conditions.every((c) => c(state));
  }

  /**
   * 组合条件 —— OR
   */
  static or(...conditions: EdgeCondition[]): EdgeCondition {
    return (state) => conditions.some((c) => c(state));
  }

  /**
   * 取反条件
   */
  static not(condition: EdgeCondition): EdgeCondition {
    return (state) => !condition(state);
  }

  /**
   * 创建路由函数 —— 根据条件选择目标节点
   */
  static route(
    routes: Array<{ condition: EdgeCondition; target: string }>,
    defaultTarget: string,
  ): RouteFunction {
    return (state) => {
      for (const route of routes) {
        if (route.condition(state)) {
          return route.target;
        }
      }
      return defaultTarget;
    };
  }

  /**
   * 创建基于 LLM 输出分类的路由
   */
  static classifyRoute(
    categories: Record<string, EdgeCondition>,
    defaultTarget: string,
  ): RouteFunction {
    return (state) => {
      for (const [category, condition] of Object.entries(categories)) {
        if (condition(state)) {
          return category;
        }
      }
      return defaultTarget;
    };
  }
}
