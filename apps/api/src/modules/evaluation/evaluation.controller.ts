import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import type { EvaluationService } from './evaluation.service';
import type { CreateEvaluationDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('evaluation')
@Controller('evaluation')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class EvaluationController {
  constructor(private readonly evaluationService: EvaluationService) {}

  @Post()
  @ApiOperation({ summary: '创建评估' })
  async create(
    @CurrentUser('sub') userId: string,
    @Body() dto: CreateEvaluationDto,
  ) {
    return this.evaluationService.create(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取评估列表' })
  async findAll(@CurrentUser('sub') userId: string) {
    return this.evaluationService.findAll(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取评估详情' })
  async findOne(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
  ) {
    return this.evaluationService.findOne(userId, id);
  }
}
