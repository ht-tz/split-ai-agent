import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateEvaluationDto } from './dto';

export interface Evaluation {
  id: string;
  userId: string;
  name: string;
  type: string;
  results: any;
  createdAt: Date;
}

@Injectable()
export class EvaluationService {
  private evaluations: Map<string, Evaluation> = new Map();

  async create(userId: string, dto: CreateEvaluationDto) {
    const id = Date.now().toString(36);
    const evaluation: Evaluation = {
      id,
      userId,
      name: dto.name,
      type: dto.type,
      results: null,
      createdAt: new Date(),
    };

    // TODO: 实际执行评估逻辑
    this.evaluations.set(id, evaluation);
    return evaluation;
  }

  async findAll(userId: string) {
    return Array.from(this.evaluations.values()).filter(
      (e) => e.userId === userId,
    );
  }

  async findOne(userId: string, id: string) {
    const evaluation = this.evaluations.get(id);
    if (!evaluation || evaluation.userId !== userId) {
      throw new NotFoundException('评估不存在');
    }
    return evaluation;
  }
}
