import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { ReasoningService } from './reasoning.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { CreateReasoningDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('reasoning')
@Controller('reasoning')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ReasoningController {
  constructor(private readonly reasoningService: ReasoningService) {}

  @Post('chain')
  @ApiOperation({ summary: '创建推理链' })
  async createChain(@CurrentUser('sub') userId: string, @Body() dto: CreateReasoningDto) {
    return this.reasoningService.createChain(userId, dto);
  }

  @Get('chain/:runId')
  @ApiOperation({ summary: '获取推理链详情' })
  async getChain(@CurrentUser('sub') userId: string, @Param('runId') runId: string) {
    return this.reasoningService.getChain(userId, runId);
  }

  @Get('chains')
  @ApiOperation({ summary: '获取推理链列表' })
  async getChains(@CurrentUser('sub') userId: string) {
    return this.reasoningService.getChains(userId);
  }
}
