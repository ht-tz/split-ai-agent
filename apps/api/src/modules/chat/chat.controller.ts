import type { MessageEvent } from '@nestjs/common';
import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Res,
  Sse,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import type { Subscriber } from 'rxjs';
import { Observable } from 'rxjs';
import type { Response } from 'express';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { ChatService } from './chat.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { CreateSessionDto, SendMessageDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('chat')
@Controller('chat')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ChatController {
  private readonly logger = new Logger(ChatController.name);

  constructor(private readonly chatService: ChatService) {}

  @Post('sessions')
  @ApiOperation({ summary: '创建会话' })
  async createSession(@CurrentUser('sub') userId: string, @Body() dto: CreateSessionDto) {
    return this.chatService.createSession(userId, dto);
  }

  @Get('sessions')
  @ApiOperation({ summary: '获取会话列表' })
  async getSessions(@CurrentUser('sub') userId: string) {
    return this.chatService.getSessions(userId);
  }

  @Get('sessions/:id')
  @ApiOperation({ summary: '获取会话详情' })
  async getSession(@CurrentUser('sub') userId: string, @Param('id') sessionId: string) {
    return this.chatService.getSession(userId, sessionId);
  }

  @Delete('sessions/:id')
  @ApiOperation({ summary: '删除会话' })
  async deleteSession(@CurrentUser('sub') userId: string, @Param('id') sessionId: string) {
    return this.chatService.deleteSession(userId, sessionId);
  }

  @Get('sessions/:id/messages')
  @ApiOperation({ summary: '获取消息列表' })
  async getMessages(@CurrentUser('sub') userId: string, @Param('id') sessionId: string) {
    return this.chatService.getMessages(userId, sessionId);
  }

  /**
   * SSE 流式对话端点 - 使用 @Sse 装饰器
   * 返回 Observable<MessageEvent>，NestJS 自动处理 SSE 协议
   */
  @Post('sessions/:id/stream')
  @Sse()
  @ApiOperation({ summary: '发送消息（SSE 流式响应）' })
  stream(
    @CurrentUser('sub') userId: string,
    @Param('id') sessionId: string,
    @Body() dto: SendMessageDto
  ): Observable<MessageEvent> {
    return new Observable<MessageEvent>((subscriber: Subscriber<MessageEvent>) => {
      const generator = this.chatService.streamMessage(userId, sessionId, dto);

      const iterate = async () => {
        try {
          for await (const step of generator) {
            if (subscriber.closed) break;
            subscriber.next({
              data: JSON.stringify(step),
              type: step.kind,
            } as MessageEvent);
          }
          if (!subscriber.closed) {
            subscriber.complete();
          }
        } catch (err) {
          const error = err instanceof Error ? err : new Error(String(err));
          if (!subscriber.closed) {
            subscriber.next({
              data: JSON.stringify({
                kind: 'error',
                content: error.message || '流式响应异常',
              }),
              type: 'error',
            } as MessageEvent);
            subscriber.complete();
          }
        }
      };

      iterate();

      // 返回清理函数（客户端断开时调用）
      return () => {
        // AsyncGenerator 会在 subscriber.closed 时自然停止迭代
      };
    });
  }

  /**
   * SSE 流式对话端点 - 备选方案：使用原生 Response 手动写入 SSE
   * 适用于需要更细粒度控制 SSE header 的场景
   */
  @Post('sessions/:id/stream-native')
  @ApiOperation({ summary: '发送消息（原生 SSE 流式响应）' })
  async streamNative(
    @CurrentUser('sub') userId: string,
    @Param('id') sessionId: string,
    @Body() dto: SendMessageDto,
    @Res() res: Response
  ) {
    // 设置 SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    try {
      for await (const step of this.chatService.streamMessage(userId, sessionId, dto)) {
        // SSE 格式: event: <type>\ndata: <json>\n\n
        res.write(`event: ${step.kind}\n`);
        res.write(`data: ${JSON.stringify(step)}\n\n`);
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      res.write(`event: error\n`);
      res.write(`data: ${JSON.stringify({ kind: 'error', content: error.message })}\n\n`);
    } finally {
      res.end();
    }
  }

  /**
   * 兼容旧接口：非流式发送消息
   */
  @Post('sessions/:id/messages')
  @ApiOperation({ summary: '发送消息（非流式）' })
  async sendMessage(
    @CurrentUser('sub') userId: string,
    @Param('id') sessionId: string,
    @Body() dto: SendMessageDto
  ) {
    console.log('=== sendMessage CALLED ===', userId, sessionId, dto.content);
    try {
      const result = await this.chatService.sendMessage(userId, sessionId, dto);
      console.log('=== sendMessage RESULT ===', JSON.stringify(result).substring(0, 500));
      return result;
    } catch (err) {
      console.error('=== sendMessage ERROR ===', err);
      throw err;
    }
  }
}
