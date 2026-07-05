import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import type { LangchainService } from './langchain.service';
import type { CreateChainDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('langchain')
@Controller('langchain')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LangchainController {
  constructor(private readonly langchainService: LangchainService) {}

  @Post('chains')
  @ApiOperation({ summary: '创建 LangChain 链' })
  async createChain(@Body() dto: CreateChainDto) {
    return this.langchainService.createChain(dto);
  }

  @Get('chains')
  @ApiOperation({ summary: '获取链列表' })
  async getChains() {
    return this.langchainService.getChains();
  }

  @Post('chains/:id/run')
  @ApiOperation({ summary: '运行链' })
  async runChain(
    @Param('id') id: string,
    @Body('input') input: string,
  ) {
    return this.langchainService.runChain(id, input);
  }
}
