import type { OnModuleInit } from '@nestjs/common';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../../core/prisma/prisma.service';
import type { CreateToolDto, UpdateToolDto } from './dto';
import type { ToolDefinition } from './builtin/generate-image.tool';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { GenerateImageTool } from './builtin/generate-image.tool';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { WebSearchTool } from './builtin/web-search.tool';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { CodeRunnerTool } from './builtin/code-runner.tool';

@Injectable()
export class ToolService implements OnModuleInit {
  private readonly logger = new Logger(ToolService.name);
  private readonly builtinTools = new Map<string, ToolDefinition>();

  constructor(
    private prisma: PrismaService,
    private generateImageTool: GenerateImageTool,
    private webSearchTool: WebSearchTool,
    private codeRunnerTool: CodeRunnerTool
  ) {}

  onModuleInit() {
    // 注册内置工具
    this.registerBuiltinTool(this.generateImageTool);
    this.registerBuiltinTool(this.webSearchTool);
    this.registerBuiltinTool(this.codeRunnerTool);

    this.logger.log(`已注册 ${this.builtinTools.size} 个内置工具`);
  }

  private registerBuiltinTool(tool: ToolDefinition) {
    this.builtinTools.set(tool.name, tool);
    this.logger.log(`注册内置工具: ${tool.name}`);
  }

  /**
   * 获取所有可用工具（内置 + 数据库自定义）
   */
  async getAvailableTools() {
    const dbTools = await this.prisma.tool.findMany({
      where: { enabled: true },
      orderBy: { createdAt: 'desc' },
    });

    const builtinToolList = Array.from(this.builtinTools.values()).map((tool) => ({
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters,
      isBuiltin: true,
    }));

    return [...builtinToolList, ...dbTools];
  }

  /**
   * 获取所有内置工具定义（用于注册到 AI 函数调用）
   */
  getBuiltinToolDefinitions() {
    return Array.from(this.builtinTools.values()).map((tool) => ({
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters,
    }));
  }

  /**
   * 执行工具
   */
  async executeTool(name: string, args: Record<string, unknown>): Promise<unknown> {
    // 先查找内置工具
    const builtinTool = this.builtinTools.get(name);
    if (builtinTool) {
      return builtinTool.execute(args);
    }

    // 再查找数据库中的自定义工具
    const dbTool = await this.prisma.tool.findFirst({
      where: { name, enabled: true },
    });

    if (!dbTool) {
      throw new NotFoundException(`工具 "${name}" 不存在或未启用`);
    }

    // TODO: 支持执行数据库中存储的自定义工具脚本
    throw new Error(`自定义工具 "${name}" 的执行尚未实现`);
  }

  /**
   * 记录工具调用日志
   */
  async logToolCall(
    toolName: string,
    args: Record<string, unknown>,
    result: unknown,
    error: string | null,
    durationMs: number,
    success: boolean
  ) {
    return this.prisma.toolCallLog.create({
      data: {
        toolName,
        arguments: args as any,
        result: result as any,
        error,
        duration: durationMs,
        success,
      },
    });
  }

  async create(dto: CreateToolDto) {
    return this.prisma.tool.create({
      data: {
        name: dto.name,
        description: dto.description,
        parameters: dto.parameters,
        isBuiltin: dto.isBuiltin || false,
      },
    });
  }

  async findAll() {
    return this.prisma.tool.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const tool = await this.prisma.tool.findUnique({
      where: { id },
    });

    if (!tool) {
      throw new NotFoundException('工具不存在');
    }

    return tool;
  }

  async update(id: string, dto: UpdateToolDto) {
    await this.findOne(id);

    return this.prisma.tool.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        parameters: dto.parameters,
        enabled: dto.enabled,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    await this.prisma.tool.delete({ where: { id } });
    return { message: '工具已删除' };
  }
}
