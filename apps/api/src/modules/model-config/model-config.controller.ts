import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import type { ModelConfigService } from './model-config.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { CreateModelConfigDto, UpdateModelConfigDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('model-config')
@Controller('model-config')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ModelConfigController {
  constructor(private readonly modelConfigService: ModelConfigService) {}

  @Post()
  @ApiOperation({ summary: '创建模型配置' })
  async create(@CurrentUser('sub') userId: string, @Body() dto: CreateModelConfigDto) {
    return this.modelConfigService.create(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取模型配置列表' })
  async findAll(@CurrentUser('sub') userId: string) {
    return this.modelConfigService.findAll(userId);
  }

  @Get('active')
  @ApiOperation({ summary: '获取当前激活的模型配置' })
  async findActive(@CurrentUser('sub') userId: string) {
    return this.modelConfigService.findActive(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取模型配置详情' })
  async findOne(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.modelConfigService.findOne(userId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新模型配置' })
  async update(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateModelConfigDto
  ) {
    return this.modelConfigService.update(userId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除模型配置' })
  async remove(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.modelConfigService.remove(userId, id);
  }
}
