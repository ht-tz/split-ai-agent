import type { MessageEvent } from '@nestjs/common';
import { Controller, Get, Post, Delete, Body, Param, UseGuards, Sse } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import type { Subscriber } from 'rxjs';
import { Observable } from 'rxjs';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { LangchainService } from './langchain.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { GraphService } from './graph.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { CreateChainDto, RunChainDto, CreateGraphDto, ExecuteGraphDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('langchain')
@Controller('langchain')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LangchainController {
  constructor(
    private readonly langchainService: LangchainService,
    private readonly graphService: GraphService
  ) {}

  // ==================== 链相关接口 ====================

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

  @Get('chains/:id')
  @ApiOperation({ summary: '获取链详情' })
  async getChain(@Param('id') id: string) {
    return this.langchainService.getChain(id);
  }

  @Post('chains/:id/run')
  @ApiOperation({ summary: '运行链' })
  async runChain(@Param('id') id: string, @Body() dto: RunChainDto) {
    return this.langchainService.runChain(id, dto.input);
  }

  @Sse('chains/:id/stream')
  @ApiOperation({ summary: '流式运行链' })
  streamChain(@Param('id') id: string, @Body() dto: RunChainDto): Observable<MessageEvent> {
    return new Observable((subscriber: Subscriber<MessageEvent>) => {
      const stream = this.langchainService.streamChain(id, dto.input);

      (async () => {
        try {
          for await (const event of stream) {
            subscriber.next({
              data: JSON.stringify(event),
              type: event.event,
            } as MessageEvent);
          }
          subscriber.complete();
        } catch (error: any) {
          subscriber.error(error);
        }
      })();
    });
  }

  @Delete('chains/:id')
  @ApiOperation({ summary: '删除链' })
  async deleteChain(@Param('id') id: string) {
    const deleted = await this.langchainService.deleteChain(id);
    return { success: deleted };
  }

  // ==================== 图相关接口 ====================

  @Post('graphs')
  @ApiOperation({ summary: '创建图' })
  async createGraph(@Body() dto: CreateGraphDto) {
    return this.graphService.createGraph(dto);
  }

  @Get('graphs')
  @ApiOperation({ summary: '获取图列表' })
  async getGraphs() {
    return this.graphService.getGraphs();
  }

  @Get('graphs/:id')
  @ApiOperation({ summary: '获取图详情' })
  async getGraph(@Param('id') id: string) {
    return this.graphService.getGraph(id);
  }

  @Post('graphs/:id/execute')
  @ApiOperation({ summary: '执行图' })
  async executeGraph(@Param('id') id: string, @Body() dto: ExecuteGraphDto) {
    return this.graphService.executeGraph(id, dto.input, {
      recursionLimit: dto.recursionLimit,
    });
  }

  @Get('graphs/:id/state')
  @ApiOperation({ summary: '获取图状态' })
  async getGraphState(@Param('id') id: string) {
    return this.graphService.getGraphState(id);
  }

  @Sse('graphs/:id/stream')
  @ApiOperation({ summary: '流式执行图' })
  streamGraph(@Param('id') id: string, @Body() dto: ExecuteGraphDto): Observable<MessageEvent> {
    return new Observable((subscriber: Subscriber<MessageEvent>) => {
      const stream = this.graphService.streamGraph(id, dto.input);

      (async () => {
        try {
          for await (const event of stream) {
            subscriber.next({
              data: JSON.stringify(event),
              type: event.event,
            } as MessageEvent);
          }
          subscriber.complete();
        } catch (error: any) {
          subscriber.error(error);
        }
      })();
    });
  }

  @Delete('graphs/:id')
  @ApiOperation({ summary: '删除图' })
  async deleteGraph(@Param('id') id: string) {
    const deleted = await this.graphService.deleteGraph(id);
    return { success: deleted };
  }
}
