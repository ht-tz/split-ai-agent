import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../../core/prisma/prisma.service';
import { encrypt, decrypt, keyPrefix } from '../../common/utils/crypto';

// ==================== 类型定义 ====================

export interface ModelConfigInput {
  modelId: string;
  label: string;
  vendor: string;
  baseUrl: string;
  apiKey?: string;
  temperature?: number;
}

export interface ModelConfigOutput {
  id: string;
  modelId: string;
  label: string;
  vendor: string;
  provider: string;
  baseUrl: string;
  apiKeyMasked: string;
  apiKeyPrefix: string;
  hasKey: boolean;
  temperature: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ResolvedModelConfig {
  apiKey: string;
  baseUrl: string;
  temperature: number;
}

// ==================== 预置模型列表 ====================

export interface PresetModel {
  id: string;
  label: string;
  vendor: string;
  baseUrl: string;
}

export const PRESET_MODELS: PresetModel[] = [
  // ─── OpenAI ───
  {
    id: 'gpt-4o-mini',
    label: 'GPT-4o mini',
    vendor: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
  },
  { id: 'gpt-4o', label: 'GPT-4o', vendor: 'OpenAI', baseUrl: 'https://api.openai.com/v1' },
  { id: 'gpt-4.1', label: 'GPT-4.1', vendor: 'OpenAI', baseUrl: 'https://api.openai.com/v1' },
  { id: 'gpt-5.5', label: 'GPT-5.5', vendor: 'OpenAI', baseUrl: 'https://api.openai.com/v1' },
  // ─── DeepSeek ───
  {
    id: 'deepseek-chat',
    label: 'DeepSeek-V3',
    vendor: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
  },
  {
    id: 'deepseek-reasoner',
    label: 'DeepSeek-R1',
    vendor: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
  },
  // ─── 通义千问（阿里） ───
  {
    id: 'qwen3-72b',
    label: 'Qwen3-72B',
    vendor: '通义千问',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  },
  {
    id: 'qwen-plus',
    label: '千问 Plus',
    vendor: '通义千问',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  },
  {
    id: 'qwen-turbo',
    label: '千问 Turbo',
    vendor: '通义千问',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  },
  // ─── 豆包（字节/火山引擎） ───
  {
    id: 'doubao-pro-4k',
    label: '豆包 Pro 4K',
    vendor: '豆包',
    baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
  },
  {
    id: 'doubao-lite-4k',
    label: '豆包 Lite 4K',
    vendor: '豆包',
    baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
  },
  // ─── 智谱 GLM ───
  {
    id: 'glm-4-plus',
    label: 'GLM-4 Plus',
    vendor: '智谱',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
  },
  {
    id: 'glm-4-flash',
    label: 'GLM-4 Flash',
    vendor: '智谱',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
  },
  // ─── Kimi（月之暗面） ───
  {
    id: 'moonshot-v1-auto',
    label: 'Kimi Auto',
    vendor: 'Kimi',
    baseUrl: 'https://api.moonshot.cn/v1',
  },
  {
    id: 'moonshot-v1-128k',
    label: 'Kimi（128K）',
    vendor: 'Kimi',
    baseUrl: 'https://api.moonshot.cn/v1',
  },
  // ─── 百度文心一言 ───
  {
    id: 'ernie-4.5',
    label: '文心 4.5',
    vendor: '文心一言',
    baseUrl: 'https://qianfan.baidubce.com/v2',
  },
  // ─── 小米 MiMo ───
  {
    id: 'mimo-v2.5-pro',
    label: 'MiMo V2.5 Pro',
    vendor: '小米',
    baseUrl: 'https://api.xiaomimimo.com/v1',
  },
  { id: 'mimo-v2.5', label: 'MiMo V2.5', vendor: '小米', baseUrl: 'https://api.xiaomimimo.com/v1' },
  // ─── MiniMax ───
  {
    id: 'minimax-m2.7',
    label: 'MiniMax M2.7',
    vendor: 'MiniMax',
    baseUrl: 'https://api.minimaxi.com/v1',
  },
];

// 厂商 API Key 获取链接
export const VENDOR_KEY_URLS: Record<string, string> = {
  OpenAI: 'https://platform.openai.com/api-keys',
  DeepSeek: 'https://platform.deepseek.com/api_keys',
  通义千问: 'https://dashscope.console.aliyun.com/apiKey',
  豆包: 'https://console.volcengine.com/ark/region:ark+cn-beijing/apiKey',
  智谱: 'https://open.bigmodel.cn/usercenter/apikeys',
  Kimi: 'https://platform.moonshot.cn/console/api-keys',
  文心一言: 'https://console.bce.baidu.com/qianfan/ais/console/applicationConsole/application',
  小米: 'https://platform.xiaomimimo.com/settings/api-keys',
  MiniMax: 'https://platform.minimaxi.com/user-center/basic-information/interface-key',
};

// ==================== 工具函数 ====================

function tempToInt(t: number): number {
  return Math.round(t * 10);
}

function tempToFloat(i: number): number {
  return i / 10;
}

function toOutput(cfg: any): ModelConfigOutput {
  const hasKey = !!cfg.apiKeyEncrypted;
  let masked = '••••••••';
  if (hasKey && cfg.apiKeyPrefix) {
    masked = `${cfg.apiKeyPrefix}••••••`;
  }
  return {
    id: cfg.id,
    modelId: cfg.modelId,
    label: cfg.label ?? '',
    vendor: cfg.vendor ?? '',
    provider: cfg.provider ?? 'openai',
    baseUrl: cfg.baseUrl,
    apiKeyMasked: masked,
    apiKeyPrefix: cfg.apiKeyPrefix ?? '',
    hasKey,
    temperature: tempToFloat(cfg.temperature),
    isActive: cfg.isActive,
    createdAt: cfg.createdAt,
    updatedAt: cfg.updatedAt,
  };
}

// ==================== 服务 ====================

@Injectable()
export class ModelConfigService {
  constructor(private prisma: PrismaService) {}

  /**
   * 获取预置模型列表
   */
  getPresetModels(): PresetModel[] {
    return PRESET_MODELS;
  }

  /**
   * 获取厂商 API Key 获取链接
   */
  getVendorKeyUrls(): Record<string, string> {
    return VENDOR_KEY_URLS;
  }

  /**
   * 获取用户的所有模型配置
   */
  async listConfigs(userId: string): Promise<ModelConfigOutput[]> {
    const configs = await this.prisma.modelConfig.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return configs.map(toOutput);
  }

  /**
   * 获取单个模型配置
   */
  async getConfig(userId: string, id: string): Promise<ModelConfigOutput> {
    const config = await this.prisma.modelConfig.findUnique({
      where: { id },
    });

    if (!config) {
      throw new NotFoundException('模型配置不存在');
    }

    if (config.userId !== userId) {
      throw new ForbiddenException('无权访问该模型配置');
    }

    return toOutput(config);
  }

  /**
   * 根据 modelId 获取配置
   */
  async getConfigByModelId(userId: string, modelId: string): Promise<ModelConfigOutput | null> {
    const config = await this.prisma.modelConfig.findFirst({
      where: { userId, modelId },
    });
    return config ? toOutput(config) : null;
  }

  /**
   * 获取当前激活的模型配置
   */
  async getActiveConfig(userId: string): Promise<ModelConfigOutput | null> {
    const config = await this.prisma.modelConfig.findFirst({
      where: { userId, isActive: true },
    });
    return config ? toOutput(config) : null;
  }

  /**
   * 解析模型配置（获取解密后的 API Key）
   */
  async resolveConfig(userId: string, modelId: string): Promise<ResolvedModelConfig | null> {
    const config = await this.prisma.modelConfig.findFirst({
      where: { userId, modelId },
    });

    if (!config || !config.apiKeyEncrypted) {
      return null;
    }

    try {
      return {
        apiKey: decrypt(config.apiKeyEncrypted),
        baseUrl: config.baseUrl,
        temperature: tempToFloat(config.temperature),
      };
    } catch {
      return null;
    }
  }

  /**
   * 保存模型配置（创建或更新）
   */
  async saveConfig(userId: string, input: ModelConfigInput): Promise<ModelConfigOutput> {
    const temp = tempToInt(input.temperature ?? 0.7);
    const encryptedKey = input.apiKey ? encrypt(input.apiKey) : null;
    const prefix = input.apiKey ? keyPrefix(input.apiKey) : null;
    const now = new Date();

    // 查找现有配置
    const existing = await this.prisma.modelConfig.findFirst({
      where: { userId, modelId: input.modelId },
    });

    if (existing) {
      // 更新
      const updateData: any = {
        label: input.label,
        vendor: input.vendor,
        baseUrl: input.baseUrl,
        temperature: temp,
        updatedAt: now,
      };
      if (encryptedKey) {
        updateData.apiKeyEncrypted = encryptedKey;
        updateData.apiKeyPrefix = prefix;
      }

      const updated = await this.prisma.modelConfig.update({
        where: { id: existing.id },
        data: updateData,
      });
      return toOutput(updated);
    }

    // 创建
    const created = await this.prisma.modelConfig.create({
      data: {
        modelId: input.modelId,
        label: input.label,
        vendor: input.vendor,
        provider: 'openai',
        baseUrl: input.baseUrl,
        apiKeyEncrypted: encryptedKey,
        apiKeyPrefix: prefix,
        temperature: temp,
        isActive: false,
        userId,
      },
    });
    return toOutput(created);
  }

  /**
   * 激活模型
   */
  async activateModel(userId: string, modelId: string): Promise<void> {
    // 先取消所有激活
    await this.prisma.modelConfig.updateMany({
      where: { userId, isActive: true },
      data: { isActive: false },
    });

    // 激活指定模型
    await this.prisma.modelConfig.updateMany({
      where: { userId, modelId },
      data: { isActive: true, updatedAt: new Date() },
    });
  }

  /**
   * 删除模型配置
   */
  async deleteConfig(userId: string, id: string): Promise<{ message: string }> {
    const config = await this.prisma.modelConfig.findUnique({
      where: { id },
    });

    if (!config) {
      throw new NotFoundException('模型配置不存在');
    }

    if (config.userId !== userId) {
      throw new ForbiddenException('无权删除该模型配置');
    }

    await this.prisma.modelConfig.delete({ where: { id } });
    return { message: '模型配置已删除' };
  }

  /**
   * 清除 API Key
   */
  async clearKey(userId: string, id: string): Promise<ModelConfigOutput> {
    const config = await this.prisma.modelConfig.findUnique({
      where: { id },
    });

    if (!config) {
      throw new NotFoundException('模型配置不存在');
    }

    if (config.userId !== userId) {
      throw new ForbiddenException('无权修改该模型配置');
    }

    const updated = await this.prisma.modelConfig.update({
      where: { id },
      data: {
        apiKeyEncrypted: null,
        apiKeyPrefix: null,
        updatedAt: new Date(),
      },
    });
    return toOutput(updated);
  }
}
