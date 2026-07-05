import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { KnowledgeService } from './knowledge.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { CreateKnowledgeBaseDto, UpdateKnowledgeBaseDto, CreateDocumentDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('knowledge')
@Controller('knowledge')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class KnowledgeController {
  constructor(private readonly knowledgeService: KnowledgeService) {}

  @Post('bases')
  @ApiOperation({ summary: '创建知识库' })
  async createBase(@CurrentUser('sub') userId: string, @Body() dto: CreateKnowledgeBaseDto) {
    return this.knowledgeService.createBase(userId, dto);
  }

  @Get('bases')
  @ApiOperation({ summary: '获取知识库列表' })
  async getBases(@CurrentUser('sub') userId: string) {
    return this.knowledgeService.getBases(userId);
  }

  @Get('bases/:id')
  @ApiOperation({ summary: '获取知识库详情' })
  async getBase(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.knowledgeService.getBase(userId, id);
  }

  @Patch('bases/:id')
  @ApiOperation({ summary: '更新知识库' })
  async updateBase(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateKnowledgeBaseDto
  ) {
    return this.knowledgeService.updateBase(userId, id, dto);
  }

  @Delete('bases/:id')
  @ApiOperation({ summary: '删除知识库' })
  async deleteBase(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.knowledgeService.deleteBase(userId, id);
  }

  @Post('bases/:id/documents')
  @ApiOperation({ summary: '添加文档' })
  async addDocument(
    @CurrentUser('sub') userId: string,
    @Param('id') baseId: string,
    @Body() dto: CreateDocumentDto
  ) {
    return this.knowledgeService.addDocument(userId, baseId, dto);
  }

  @Get('bases/:id/documents')
  @ApiOperation({ summary: '获取文档列表' })
  async getDocuments(@CurrentUser('sub') userId: string, @Param('id') baseId: string) {
    return this.knowledgeService.getDocuments(userId, baseId);
  }

  @Post('bases/:id/search')
  @ApiOperation({ summary: '搜索知识库（向量相似度搜索）' })
  @ApiQuery({ name: 'query', description: '搜索查询' })
  @ApiQuery({ name: 'topK', description: '返回结果数量', required: false })
  async search(
    @CurrentUser('sub') userId: string,
    @Param('id') baseId: string,
    @Query('query') query: string,
    @Query('topK') topK?: number
  ) {
    return this.knowledgeService.search(userId, baseId, query, topK);
  }
}
