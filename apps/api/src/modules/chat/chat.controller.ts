import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, Sse } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { CreateSessionDto, SendMessageDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('chat')
@Controller('chat')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('sessions')
  @ApiOperation({ summary: '创建会话' })
  async createSession(
    @CurrentUser('sub') userId: string,
    @Body() dto: CreateSessionDto,
  ) {
    return this.chatService.createSession(userId, dto);
  }

  @Get('sessions')
  @ApiOperation({ summary: '获取会话列表' })
  async getSessions(@CurrentUser('sub') userId: string) {
    return this.chatService.getSessions(userId);
  }

  @Get('sessions/:id')
  @ApiOperation({ summary: '获取会话详情' })
  async getSession(
    @CurrentUser('sub') userId: string,
    @Param('id') sessionId: string,
  ) {
    return this.chatService.getSession(userId, sessionId);
  }

  @Delete('sessions/:id')
  @ApiOperation({ summary: '删除会话' })
  async deleteSession(
    @CurrentUser('sub') userId: string,
    @Param('id') sessionId: string,
  ) {
    return this.chatService.deleteSession(userId, sessionId);
  }

  @Get('sessions/:id/messages')
  @ApiOperation({ summary: '获取消息列表' })
  async getMessages(
    @CurrentUser('sub') userId: string,
    @Param('id') sessionId: string,
  ) {
    return this.chatService.getMessages(userId, sessionId);
  }

  @Post('sessions/:id/messages')
  @ApiOperation({ summary: '发送消息（SSE 流式响应）' })
  async sendMessage(
    @CurrentUser('sub') userId: string,
    @Param('id') sessionId: string,
    @Body() dto: SendMessageDto,
  ) {
    return this.chatService.sendMessage(userId, sessionId, dto);
  }
}
