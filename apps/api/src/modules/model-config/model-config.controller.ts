import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import type { ModelConfigService } from './model-config.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { CreateModelConfigDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('model-config')
@Controller('model-config')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ModelConfigController {
  constructor(private readonly modelConfigService: ModelConfigService) {}

  @Get('presets')
  @Public()
  @ApiOperation({ summary: '获取预置模型列表（公开）' })
  getPresets() {
    return this.modelConfigService.getPresetModels();
  }

  @Get('vendor-urls')
  @Public()
  @ApiOperation({ summary: '获取厂商 API Key 获取链接（公开）' })
  getVendorUrls() {
    return this.modelConfigService.getVendorKeyUrls();
  }

  @Get()
  @ApiOperation({ summary: '获取用户的所有模型配置' })
  async listConfigs(@CurrentUser('sub') userId: string) {
    return this.modelConfigService.listConfigs(userId);
  }

  @Get('active')
  @ApiOperation({ summary: '获取当前激活的模型配置' })
  async getActive(@CurrentUser('sub') userId: string) {
    return this.modelConfigService.getActiveConfig(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取模型配置详情' })
  async getConfig(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.modelConfigService.getConfig(userId, id);
  }

  @Post()
  @ApiOperation({ summary: '保存模型配置（创建或更新）' })
  async saveConfig(@CurrentUser('sub') userId: string, @Body() dto: CreateModelConfigDto) {
    return this.modelConfigService.saveConfig(userId, dto);
  }

  @Post(':id/activate')
  @ApiOperation({ summary: '激活模型' })
  async activateModel(@CurrentUser('sub') userId: string, @Param('id') modelId: string) {
    await this.modelConfigService.activateModel(userId, modelId);
    return { message: '模型已激活' };
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除模型配置' })
  async deleteConfig(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.modelConfigService.deleteConfig(userId, id);
  }

  @Post(':id/clear-key')
  @ApiOperation({ summary: '清除 API Key' })
  async clearKey(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.modelConfigService.clearKey(userId, id);
  }
}
