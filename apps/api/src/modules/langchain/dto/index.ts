import { IsString, IsOptional, IsObject, IsArray, ValidateNested, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

/**
 * 消息 DTO
 */
export class MessageDto {
  @ApiProperty({ description: '角色', enum: ['system', 'user', 'assistant'] })
  @IsString()
  role: string;

  @ApiProperty({ description: '消息内容' })
  @IsString()
  content: string;
}

/**
 * 创建链 DTO
 */
export class CreateChainDto {
  @ApiProperty({ description: '链名称' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: '模型名称', example: 'gpt-4' })
  @IsOptional()
  @IsString()
  model?: string;

  @ApiPropertyOptional({ description: 'Provider 名称', example: 'openai' })
  @IsOptional()
  @IsString()
  provider?: string;

  @ApiPropertyOptional({ description: '消息模板', type: [MessageDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MessageDto)
  messages?: MessageDto[];

  @ApiPropertyOptional({ description: '温度参数', example: 0.7 })
  @IsOptional()
  @IsNumber()
  temperature?: number;

  @ApiPropertyOptional({ description: '最大 token 数', example: 2048 })
  @IsOptional()
  @IsNumber()
  maxTokens?: number;

  @ApiPropertyOptional({ description: '链类型', example: 'sequential' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({ description: '配置' })
  @IsOptional()
  @IsObject()
  config?: any;
}

/**
 * 运行链 DTO
 */
export class RunChainDto {
  @ApiProperty({ description: '输入参数' })
  @IsObject()
  input: Record<string, unknown>;
}

/**
 * 图节点定义 DTO
 */
export class GraphNodeDto {
  @ApiProperty({ description: '节点 ID' })
  @IsString()
  id: string;

  @ApiProperty({ description: '节点类型', enum: ['llm', 'tool', 'condition', 'custom'] })
  @IsString()
  type: 'llm' | 'tool' | 'condition' | 'custom';

  @ApiProperty({ description: '节点配置' })
  @IsObject()
  config: Record<string, unknown>;
}

/**
 * 图边定义 DTO
 */
export class GraphEdgeDto {
  @ApiProperty({ description: '源节点 ID' })
  @IsString()
  from: string;

  @ApiProperty({ description: '目标节点 ID' })
  @IsString()
  to: string;

  @ApiPropertyOptional({ description: '条件表达式', example: 'status == success' })
  @IsOptional()
  @IsString()
  condition?: string;
}

/**
 * 创建图 DTO
 */
export class CreateGraphDto {
  @ApiProperty({ description: '图名称' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ description: '图描述' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: '节点列表', type: [GraphNodeDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphNodeDto)
  nodes: GraphNodeDto[];

  @ApiProperty({ description: '边列表', type: [GraphEdgeDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GraphEdgeDto)
  edges: GraphEdgeDto[];

  @ApiProperty({ description: '入口节点 ID' })
  @IsString()
  entryPoint: string;
}

/**
 * 执行图 DTO
 */
export class ExecuteGraphDto {
  @ApiProperty({ description: '输入状态' })
  @IsObject()
  input: Record<string, unknown>;

  @ApiPropertyOptional({ description: '递归限制', example: 25 })
  @IsOptional()
  @IsNumber()
  recursionLimit?: number;
}
