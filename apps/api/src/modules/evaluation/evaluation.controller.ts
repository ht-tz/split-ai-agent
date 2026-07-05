import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { EvaluationService } from './evaluation.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { CreateEvaluationDto, CompareModelsDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('evaluation')
@Controller('evaluation')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class EvaluationController {
  constructor(private readonly evaluationService: EvaluationService) {}

  @Post('run')
  @ApiOperation({ summary: '运行模型评估' })
  async runEvaluation(@CurrentUser('sub') userId: string, @Body() dto: CreateEvaluationDto) {
    return this.evaluationService.runEvaluation(userId, dto);
  }

  @Post('compare')
  @ApiOperation({ summary: '对比多个模型' })
  async compareModels(@CurrentUser('sub') userId: string, @Body() dto: CompareModelsDto) {
    return this.evaluationService.compareModels(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取评估列表' })
  async findAll(@CurrentUser('sub') userId: string) {
    return this.evaluationService.findAll(userId);
  }

  @Get('comparisons')
  @ApiOperation({ summary: '获取模型对比列表' })
  async findAllComparisons(@CurrentUser('sub') userId: string) {
    return this.evaluationService.findAllComparisons(userId);
  }

  @Get('comparisons/:id')
  @ApiOperation({ summary: '获取模型对比详情' })
  async findOneComparison(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.evaluationService.findOneComparison(userId, id);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取评估详情' })
  async findOne(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.evaluationService.findOne(userId, id);
  }
}
