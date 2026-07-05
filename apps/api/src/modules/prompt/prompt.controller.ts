import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PromptService } from './prompt.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { CreatePromptDto, UpdatePromptDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('prompts')
@Controller('prompts')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PromptController {
  constructor(private readonly promptService: PromptService) {}

  @Post()
  @ApiOperation({ summary: '创建提示词模板' })
  async create(@CurrentUser('sub') userId: string, @Body() dto: CreatePromptDto) {
    return this.promptService.create(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取提示词模板列表' })
  async findAll(@CurrentUser('sub') userId: string) {
    return this.promptService.findAll(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取提示词模板详情' })
  async findOne(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.promptService.findOne(userId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新提示词模板' })
  async update(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdatePromptDto
  ) {
    return this.promptService.update(userId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除提示词模板' })
  async remove(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.promptService.remove(userId, id);
  }

  @Get(':id/versions')
  @ApiOperation({ summary: '获取版本历史' })
  async getVersions(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.promptService.getVersions(userId, id);
  }
}
