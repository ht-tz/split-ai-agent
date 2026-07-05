import { Injectable, Logger, NotFoundException } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { LLMProviderService } from '../../core/llm/llm.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { GraphBuilder, GraphNode, CompiledGraph } from '../../core/langchain/graph';

/**
 * 图配置接口
 */
export interface GraphConfig {
  id: string;
  name: string;
  description?: string;
  nodes: GraphNodeDefinition[];
  edges: GraphEdgeDefinition[];
  entryPoint: string;
  createdAt: Date;
}

/**
 * 图节点定义
 */
export interface GraphNodeDefinition {
  id: string;
  type: 'llm' | 'tool' | 'condition' | 'custom';
  config: Record<string, unknown>;
}

/**
 * 图边定义
 */
export interface GraphEdgeDefinition {
  from: string;
  to: string;
  condition?: string; // 条件表达式字符串
}

/**
 * 图执行结果
 */
export interface GraphExecutionResult {
  graphId: string;
  success: boolean;
  output: Record<string, unknown>;
  steps: Array<{
    node: string;
    output: Record<string, unknown>;
    duration: number;
  }>;
  totalDuration: number;
}

/**
 * 图状态
 */
export interface GraphState {
  graphId: string;
  status: 'idle' | 'running' | 'completed' | 'failed';
  currentNode?: string;
  state: Record<string, unknown>;
  steps: Array<{
    node: string;
    timestamp: number;
    output?: Record<string, unknown>;
  }>;
  startedAt?: Date;
  completedAt?: Date;
}

/**
 * 图服务 —— 负责图的创建、执行和状态管理
 */
@Injectable()
export class GraphService {
  private readonly logger = new Logger(GraphService.name);
  private readonly graphs: Map<string, GraphConfig> = new Map();
  private readonly compiledGraphs: Map<string, CompiledGraph> = new Map();
  private readonly graphStates: Map<string, GraphState> = new Map();

  constructor(private readonly llmService: LLMProviderService) {}

  /**
   * 创建图
   *
   * 根据节点和边定义构建可执行的图。
   */
  async createGraph(config: {
    name: string;
    description?: string;
    nodes: GraphNodeDefinition[];
    edges: GraphEdgeDefinition[];
    entryPoint: string;
  }): Promise<GraphConfig> {
    const id = `graph_${Date.now().toString(36)}`;

    const graph: GraphConfig = {
      id,
      name: config.name,
      description: config.description,
      nodes: config.nodes,
      edges: config.edges,
      entryPoint: config.entryPoint,
      createdAt: new Date(),
    };

    // 编译图
    const compiled = this.compileGraph(graph);
    this.compiledGraphs.set(id, compiled);
    this.graphs.set(id, graph);

    // 初始化状态
    this.graphStates.set(id, {
      graphId: id,
      status: 'idle',
      state: {},
      steps: [],
    });

    this.logger.log(`创建图: ${id} (${config.name}), 节点数: ${config.nodes.length}`);

    return graph;
  }

  /**
   * 获取图列表
   */
  async getGraphs(): Promise<GraphConfig[]> {
    return Array.from(this.graphs.values());
  }

  /**
   * 获取单个图配置
   */
  async getGraph(graphId: string): Promise<GraphConfig> {
    const graph = this.graphs.get(graphId);
    if (!graph) {
      throw new NotFoundException(`图不存在: ${graphId}`);
    }
    return graph;
  }

  /**
   * 执行图
   *
   * 运行编译后的图，传入初始状态并返回执行结果。
   */
  async executeGraph(
    graphId: string,
    input: Record<string, unknown>,
    config?: { recursionLimit?: number }
  ): Promise<GraphExecutionResult> {
    const compiled = this.compiledGraphs.get(graphId);
    if (!compiled) {
      throw new NotFoundException(`图不存在或未编译: ${graphId}`);
    }

    const startTime = Date.now();
    const steps: GraphExecutionResult['steps'] = [];

    this.logger.log(`执行图: ${graphId}`);

    // 更新状态为运行中
    this.updateGraphState(graphId, {
      status: 'running',
      state: input,
      startedAt: new Date(),
    });

    try {
      // 使用 CompiledGraph 执行
      const result = await compiled.invoke(input, config);

      // 收集执行步骤
      // 注意: 这里简化处理，实际实现中 CompiledGraph 应该返回步骤信息
      steps.push({
        node: 'output',
        output: result,
        duration: Date.now() - startTime,
      });

      // 更新状态为完成
      this.updateGraphState(graphId, {
        status: 'completed',
        state: result,
        completedAt: new Date(),
      });

      return {
        graphId,
        success: true,
        output: result,
        steps,
        totalDuration: Date.now() - startTime,
      };
    } catch (error: any) {
      this.logger.error(`图执行失败: ${error.message}`, error.stack);

      // 更新状态为失败
      this.updateGraphState(graphId, {
        status: 'failed',
        state: { error: error.message },
        completedAt: new Date(),
      });

      return {
        graphId,
        success: false,
        output: { error: error.message },
        steps,
        totalDuration: Date.now() - startTime,
      };
    }
  }

  /**
   * 获取图状态
   *
   * 返回图的当前执行状态，包括当前节点、已执行步骤等。
   */
  async getGraphState(graphId: string): Promise<GraphState> {
    const state = this.graphStates.get(graphId);
    if (!state) {
      throw new NotFoundException(`图状态不存在: ${graphId}`);
    }
    return state;
  }

  /**
   * 流式执行图
   *
   * 以流式方式执行图，返回每个节点的执行结果。
   */
  async *streamGraph(
    graphId: string,
    input: Record<string, unknown>
  ): AsyncGenerator<{
    event: 'start' | 'node_start' | 'node_end' | 'end' | 'error';
    node?: string;
    state: Record<string, unknown>;
    timestamp: number;
  }> {
    const compiled = this.compiledGraphs.get(graphId);
    if (!compiled) {
      throw new NotFoundException(`图不存在或未编译: ${graphId}`);
    }

    this.logger.log(`流式执行图: ${graphId}`);

    yield {
      event: 'start',
      state: input,
      timestamp: Date.now(),
    };

    try {
      const stream = compiled.stream(input);

      for await (const step of stream) {
        yield {
          event: 'node_end',
          node: step.node,
          state: step.state,
          timestamp: Date.now(),
        };
      }

      yield {
        event: 'end',
        state: {},
        timestamp: Date.now(),
      };
    } catch (error: any) {
      this.logger.error(`流式执行失败: ${error.message}`, error.stack);
      yield {
        event: 'error',
        state: { error: error.message },
        timestamp: Date.now(),
      };
    }
  }

  /**
   * 删除图
   */
  async deleteGraph(graphId: string): Promise<boolean> {
    const exists = this.graphs.has(graphId);
    if (exists) {
      this.graphs.delete(graphId);
      this.compiledGraphs.delete(graphId);
      this.graphStates.delete(graphId);
      this.logger.log(`删除图: ${graphId}`);
    }
    return exists;
  }

  /**
   * 编译图
   *
   * 将图配置转换为可执行的 CompiledGraph。
   */
  private compileGraph(config: GraphConfig): CompiledGraph {
    const builder = new GraphBuilder();

    // 添加节点
    for (const nodeDef of config.nodes) {
      const node: GraphNode = {
        id: nodeDef.id,
        type: nodeDef.type,
        config: nodeDef.config,
        handler: this.createNodeHandler(nodeDef),
      };
      builder.addNode(node);
    }

    // 添加边
    for (const edgeDef of config.edges) {
      const condition = edgeDef.condition
        ? this.createConditionHandler(edgeDef.condition)
        : undefined;
      builder.addEdge(edgeDef.from, edgeDef.to, condition);
    }

    // 设置入口节点
    builder.setEntryPoint(config.entryPoint);

    return builder.build();
  }

  /**
   * 创建节点处理器
   *
   * 根据节点类型创建相应的处理函数。
   */
  private createNodeHandler(
    nodeDef: GraphNodeDefinition
  ): (state: Record<string, unknown>) => Promise<Record<string, unknown>> {
    switch (nodeDef.type) {
      case 'llm':
        return async (state: Record<string, unknown>) => {
          const provider = (nodeDef.config.provider as string) || 'mock';
          const model = (nodeDef.config.model as string) || 'mock-model';
          const systemPrompt = (nodeDef.config.systemPrompt as string) || '';
          const userPrompt = (nodeDef.config.userPrompt as string) || '';

          // 解析模板变量
          const resolvedPrompt = this.resolveTemplate(userPrompt, state);

          const messages = [
            ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
            { role: 'user', content: resolvedPrompt },
          ];

          const result = await this.llmService.complete(provider, messages, { model });

          return {
            ...state,
            [`${nodeDef.id}_output`]: result,
          };
        };

      case 'tool':
        return async (state: Record<string, unknown>) => {
          // 工具节点：执行配置的工具
          const toolName = nodeDef.config.toolName as string;
          this.logger.debug(`执行工具: ${toolName}`);

          // TODO: 实际工具执行逻辑
          return {
            ...state,
            [`${nodeDef.id}_output`]: `Tool ${toolName} executed`,
          };
        };

      case 'condition':
        return async (state: Record<string, unknown>) => {
          // 条件节点：根据条件分支
          const conditionKey = nodeDef.config.conditionKey as string;
          const conditionValue = state[conditionKey];

          return {
            ...state,
            [`${nodeDef.id}_result`]: conditionValue,
          };
        };

      case 'custom':
      default:
        return async (state: Record<string, unknown>) => {
          // 自定义节点：直接透传状态
          return state;
        };
    }
  }

  /**
   * 创建条件处理器
   *
   * 将条件表达式字符串转换为条件函数。
   */
  private createConditionHandler(
    conditionExpr: string
  ): (state: Record<string, unknown>) => boolean {
    // 简单的条件表达式解析
    // 支持格式: "key == value" 或 "key != value"
    const match = conditionExpr.match(/^(\w+)\s*(==|!=)\s*(.+)$/);
    if (!match) {
      // 默认返回 true
      return () => true;
    }

    const [, key, operator, value] = match;
    return (state: Record<string, unknown>) => {
      const stateValue = String(state[key]);
      if (operator === '==') {
        return stateValue === value;
      }
      return stateValue !== value;
    };
  }

  /**
   * 解析模板变量
   */
  private resolveTemplate(template: string, variables: Record<string, unknown>): string {
    return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
      const value = variables[key];
      return value !== undefined ? String(value) : match;
    });
  }

  /**
   * 更新图状态
   */
  private updateGraphState(graphId: string, updates: Partial<GraphState>): void {
    const current = this.graphStates.get(graphId);
    if (current) {
      this.graphStates.set(graphId, { ...current, ...updates });
    }
  }
}
