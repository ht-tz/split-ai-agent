import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { LLMProviderService } from '../../core/llm/llm.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../../core/prisma/prisma.service';
import type { CreateEvaluationDto, CompareModelsDto } from './dto';

// ==================== 类型定义 ====================

export interface TestCaseResult {
  input: string;
  expected: string;
  actual: string;
  duration: number;
  score: number;
  error?: string;
}

export interface EvaluationMetrics {
  accuracy: number;
  avgResponseTime: number;
  totalTestCases: number;
  passedTestCases: number;
  failedTestCases: number;
  scoreDistribution: {
    excellent: number; // 0.9 - 1.0
    good: number; // 0.7 - 0.9
    fair: number; // 0.5 - 0.7
    poor: number; // 0.0 - 0.5
  };
}

export interface EvaluationResult {
  id: string;
  userId: string;
  name: string;
  type: string;
  model: string;
  results: TestCaseResult[];
  metrics: EvaluationMetrics;
  createdAt: Date;
}

export interface ModelComparisonResult {
  id: string;
  userId: string;
  name: string;
  models: string[];
  comparison: Array<{
    model: string;
    metrics: EvaluationMetrics;
    results: TestCaseResult[];
  }>;
  ranking: Array<{
    model: string;
    overallScore: number;
    rank: number;
  }>;
  createdAt: Date;
}

// ==================== 服务实现 ====================

@Injectable()
export class EvaluationService {
  private readonly logger = new Logger(EvaluationService.name);
  private readonly evaluations: Map<string, EvaluationResult> = new Map();
  private readonly comparisons: Map<string, ModelComparisonResult> = new Map();

  constructor(
    private readonly llmService: LLMProviderService,
    private readonly prisma: PrismaService
  ) {}

  /**
   * 运行单模型评估
   */
  async runEvaluation(userId: string, dto: CreateEvaluationDto): Promise<EvaluationResult> {
    const { provider, model } = this.parseModelIdentifier(dto.model);
    const results: TestCaseResult[] = [];

    this.logger.log(`开始评估: model=${dto.model}, testCases=${dto.testCases.length}`);

    for (const testCase of dto.testCases) {
      try {
        const startTime = Date.now();
        const response = await this.llmService.complete(
          provider,
          [{ role: 'user', content: testCase.input }],
          { model }
        );
        const duration = Date.now() - startTime;

        results.push({
          input: testCase.input,
          expected: testCase.expectedOutput,
          actual: response,
          duration,
          score: this.calculateScore(response, testCase.expectedOutput),
        });
      } catch (error) {
        this.logger.error(`测试用例执行失败: ${testCase.input}`, error);
        results.push({
          input: testCase.input,
          expected: testCase.expectedOutput,
          actual: '',
          duration: 0,
          score: 0,
          error: error instanceof Error ? error.message : '未知错误',
        });
      }
    }

    const metrics = this.aggregateMetrics(results);
    const id = this.generateId();

    const evaluation: EvaluationResult = {
      id,
      userId,
      name: dto.name,
      type: dto.type,
      model: dto.model,
      results,
      metrics,
      createdAt: new Date(),
    };

    this.evaluations.set(id, evaluation);

    this.logger.log(
      `评估完成: id=${id}, accuracy=${metrics.accuracy.toFixed(2)}, avgTime=${metrics.avgResponseTime}ms`
    );

    return evaluation;
  }

  /**
   * 对比多个模型
   */
  async compareModels(userId: string, dto: CompareModelsDto): Promise<ModelComparisonResult> {
    if (dto.models.length < 2) {
      throw new BadRequestException('至少需要两个模型进行对比');
    }

    this.logger.log(
      `开始模型对比: models=${dto.models.join(', ')}, testCases=${dto.testCases.length}`
    );

    const comparison: ModelComparisonResult['comparison'] = [];

    for (const modelId of dto.models) {
      const evaluation = await this.runEvaluation(userId, {
        name: `${dto.name} - ${modelId}`,
        type: 'comparison',
        model: modelId,
        testCases: dto.testCases,
        config: dto.config,
      });

      comparison.push({
        model: modelId,
        metrics: evaluation.metrics,
        results: evaluation.results,
      });
    }

    // 计算排名
    const ranking = this.calculateRanking(comparison);
    const id = this.generateId();

    const result: ModelComparisonResult = {
      id,
      userId,
      name: dto.name,
      models: dto.models,
      comparison,
      ranking,
      createdAt: new Date(),
    };

    this.comparisons.set(id, result);

    this.logger.log(
      `模型对比完成: id=${id}, ranking=${ranking.map((r) => `${r.model}(${r.rank})`).join(', ')}`
    );

    return result;
  }

  /**
   * 获取评估列表
   */
  async findAll(userId: string): Promise<EvaluationResult[]> {
    return Array.from(this.evaluations.values()).filter((e) => e.userId === userId);
  }

  /**
   * 获取评估详情
   */
  async findOne(userId: string, id: string): Promise<EvaluationResult> {
    const evaluation = this.evaluations.get(id);
    if (!evaluation || evaluation.userId !== userId) {
      throw new NotFoundException('评估不存在');
    }
    return evaluation;
  }

  /**
   * 获取对比列表
   */
  async findAllComparisons(userId: string): Promise<ModelComparisonResult[]> {
    return Array.from(this.comparisons.values()).filter((c) => c.userId === userId);
  }

  /**
   * 获取对比详情
   */
  async findOneComparison(userId: string, id: string): Promise<ModelComparisonResult> {
    const comparison = this.comparisons.get(id);
    if (!comparison || comparison.userId !== userId) {
      throw new NotFoundException('模型对比不存在');
    }
    return comparison;
  }

  // ==================== 私有方法 ====================

  /**
   * 解析模型标识符 (provider/model)
   */
  private parseModelIdentifier(modelId: string): { provider: string; model: string } {
    const parts = modelId.split('/');
    if (parts.length === 2) {
      return { provider: parts[0], model: parts[1] };
    }
    // 如果没有 provider 前缀，尝试推断
    if (modelId.startsWith('gpt-')) return { provider: 'openai', model: modelId };
    if (modelId.startsWith('claude-')) return { provider: 'anthropic', model: modelId };
    if (modelId.startsWith('deepseek-')) return { provider: 'deepseek', model: modelId };
    return { provider: 'mock', model: modelId };
  }

  /**
   * 计算单个测试用例的得分
   * 使用多维度评分：精确匹配、关键词覆盖率、语义相似度
   */
  private calculateScore(actual: string, expected: string): number {
    if (!actual || !expected) return 0;

    const normalizedActual = actual.trim().toLowerCase();
    const normalizedExpected = expected.trim().toLowerCase();

    // 精确匹配
    if (normalizedActual === normalizedExpected) return 1.0;

    // 关键词覆盖率
    const expectedKeywords = this.extractKeywords(normalizedExpected);
    const actualKeywords = this.extractKeywords(normalizedActual);

    if (expectedKeywords.length === 0) return 0;

    const matchedKeywords = expectedKeywords.filter((kw) =>
      actualKeywords.some((akw) => akw.includes(kw) || kw.includes(akw))
    );
    const keywordScore = matchedKeywords.length / expectedKeywords.length;

    // 长度相似度惩罚
    const lengthRatio =
      Math.min(normalizedActual.length, normalizedExpected.length) /
      Math.max(normalizedActual.length, normalizedExpected.length);
    const lengthPenalty = 0.7 + 0.3 * lengthRatio;

    return Math.min(1.0, keywordScore * lengthPenalty);
  }

  /**
   * 提取关键词
   */
  private extractKeywords(text: string): string[] {
    // 移除标点符号和停用词，提取有意义的词汇
    const stopWords = new Set([
      '的',
      '了',
      '是',
      '在',
      '有',
      '和',
      '与',
      '或',
      '但',
      '而',
      'the',
      'a',
      'an',
      'is',
      'are',
      'was',
      'were',
      'in',
      'on',
      'at',
      'to',
      'for',
      'of',
      'with',
    ]);

    return text
      .replace(/[^\w\s一-鿿]/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 1 && !stopWords.has(word));
  }

  /**
   * 聚合评估指标
   */
  private aggregateMetrics(results: TestCaseResult[]): EvaluationMetrics {
    const validResults = results.filter((r) => !r.error);
    const totalTestCases = results.length;
    const passedTestCases = validResults.filter((r) => r.score >= 0.7).length;
    const failedTestCases = totalTestCases - passedTestCases;

    const accuracy =
      validResults.length > 0
        ? validResults.reduce((sum, r) => sum + r.score, 0) / validResults.length
        : 0;

    const avgResponseTime =
      validResults.length > 0
        ? Math.round(validResults.reduce((sum, r) => sum + r.duration, 0) / validResults.length)
        : 0;

    const scoreDistribution = {
      excellent: validResults.filter((r) => r.score >= 0.9).length,
      good: validResults.filter((r) => r.score >= 0.7 && r.score < 0.9).length,
      fair: validResults.filter((r) => r.score >= 0.5 && r.score < 0.7).length,
      poor: validResults.filter((r) => r.score < 0.5).length,
    };

    return {
      accuracy,
      avgResponseTime,
      totalTestCases,
      passedTestCases,
      failedTestCases,
      scoreDistribution,
    };
  }

  /**
   * 计算模型排名
   */
  private calculateRanking(
    comparison: ModelComparisonResult['comparison']
  ): ModelComparisonResult['ranking'] {
    // 综合评分：准确率 60% + 响应速度 20% + 通过率 20%
    const scores = comparison.map((item) => {
      const speedScore =
        item.metrics.avgResponseTime > 0
          ? Math.max(0, 1 - item.metrics.avgResponseTime / 10000)
          : 0;
      const passRate =
        item.metrics.totalTestCases > 0
          ? item.metrics.passedTestCases / item.metrics.totalTestCases
          : 0;

      return {
        model: item.model,
        overallScore: item.metrics.accuracy * 0.6 + speedScore * 0.2 + passRate * 0.2,
      };
    });

    // 按综合评分降序排序
    scores.sort((a, b) => b.overallScore - a.overallScore);

    return scores.map((s, index) => ({
      model: s.model,
      overallScore: Math.round(s.overallScore * 1000) / 1000,
      rank: index + 1,
    }));
  }

  /**
   * 生成唯一 ID
   */
  private generateId(): string {
    return `eval_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }
}
