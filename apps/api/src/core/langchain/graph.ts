import { Logger } from '@nestjs/common';

/**
 * 图节点定义
 */
export interface GraphNode {
  id: string;
  type: 'llm' | 'tool' | 'condition' | 'custom';
  config: Record<string, unknown>;
  handler?: (state: Record<string, unknown>) => Promise<Record<string, unknown>>;
}

/**
 * 图边定义
 */
export interface GraphEdge {
  from: string;
  to: string;
  condition?: (state: Record<string, unknown>) => boolean;
}

/**
 * 图构建器 —— 用于构建 LangGraph 执行图
 */
export class GraphBuilder {
  private readonly nodes: Map<string, GraphNode> = new Map();
  private readonly edges: GraphEdge[] = [];
  private readonly logger = new Logger(GraphBuilder.name);
  private entryPoint: string | null = null;

  /**
   * 添加节点
   */
  addNode(node: GraphNode): this {
    this.nodes.set(node.id, node);
    if (!this.entryPoint) {
      this.entryPoint = node.id;
    }
    return this;
  }

  /**
   * 添加边
   */
  addEdge(from: string, to: string, condition?: (state: Record<string, unknown>) => boolean): this {
    this.edges.push({ from, to, condition });
    return this;
  }

  /**
   * 设置入口节点
   */
  setEntryPoint(nodeId: string): this {
    if (!this.nodes.has(nodeId)) {
      throw new Error(`节点 ${nodeId} 不存在`);
    }
    this.entryPoint = nodeId;
    return this;
  }

  /**
   * 构建图
   */
  build(): CompiledGraph {
    if (!this.entryPoint) {
      throw new Error('未设置入口节点');
    }

    return new CompiledGraph(
      new Map(this.nodes),
      [...this.edges],
      this.entryPoint,
    );
  }
}

/**
 * 编译后的图 —— 可执行的图实例
 */
export class CompiledGraph {
  private readonly logger = new Logger(CompiledGraph.name);

  constructor(
    private readonly nodes: Map<string, GraphNode>,
    private readonly edges: GraphEdge[],
    private readonly entryPoint: string,
  ) {}

  /**
   * 执行图
   */
  async invoke(state: Record<string, unknown>, config?: { recursionLimit?: number }): Promise<Record<string, unknown>> {
    const limit = config?.recursionLimit ?? 25;
    let currentNode: string | null = this.entryPoint;
    let steps = 0;

    while (currentNode && steps < limit) {
      const node = this.nodes.get(currentNode);
      if (!node) {
        throw new Error(`节点 ${currentNode} 不存在`);
      }

      this.logger.debug(`执行节点: ${currentNode}`);

      // 执行节点处理器
      if (node.handler) {
        state = { ...state, ...(await node.handler(state)) };
      }

      // 查找下一个节点
      const nextEdge = this.edges.find((e) => {
        if (e.from !== currentNode) return false;
        if (e.condition) return e.condition(state);
        return true;
      });

      currentNode = nextEdge?.to ?? null;
      steps++;
    }

    if (steps >= limit) {
      throw new Error(`超过最大递归限制: ${limit}`);
    }

    return state;
  }

  /**
   * 流式执行图
   */
  async *stream(state: Record<string, unknown>): AsyncGenerator<{ node: string; state: Record<string, unknown> }> {
    let currentNode: string | null = this.entryPoint;

    while (currentNode) {
      const node = this.nodes.get(currentNode);
      if (!node) break;

      if (node.handler) {
        state = { ...state, ...(await node.handler(state)) };
      }

      yield { node: currentNode, state };

      const nextEdge = this.edges.find((e) => {
        if (e.from !== currentNode) return false;
        if (e.condition) return e.condition(state);
        return true;
      });

      currentNode = nextEdge?.to ?? null;
    }
  }
}
