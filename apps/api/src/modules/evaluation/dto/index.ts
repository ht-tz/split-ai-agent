import { IsString, IsOptional, IsObject, IsArray, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class TestCaseDto {
  @ApiProperty({ description: '测试输入' })
  @IsString()
  input: string;

  @ApiProperty({ description: '期望输出' })
  @IsString()
  expectedOutput: string;
}

export class CreateEvaluationDto {
  @ApiProperty({ description: '评估名称' })
  @IsString()
  name: string;

  @ApiProperty({ description: '评估类型', example: 'accuracy' })
  @IsString()
  type: string;

  @ApiProperty({ description: '要评估的模型标识 (provider/model)', example: 'openai/gpt-4' })
  @IsString()
  model: string;

  @ApiProperty({ description: '测试用例列表', type: [TestCaseDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TestCaseDto)
  testCases: TestCaseDto[];

  @ApiProperty({ description: '评估配置', required: false })
  @IsOptional()
  @IsObject()
  config?: Record<string, unknown>;
}

export class CompareModelsDto {
  @ApiProperty({ description: '评估名称' })
  @IsString()
  name: string;

  @ApiProperty({
    description: '要对比的模型列表',
    example: ['openai/gpt-4', 'anthropic/claude-3-sonnet'],
  })
  @IsArray()
  @IsString({ each: true })
  models: string[];

  @ApiProperty({ description: '测试用例列表', type: [TestCaseDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TestCaseDto)
  testCases: TestCaseDto[];

  @ApiProperty({ description: '评估配置', required: false })
  @IsOptional()
  @IsObject()
  config?: Record<string, unknown>;
}
