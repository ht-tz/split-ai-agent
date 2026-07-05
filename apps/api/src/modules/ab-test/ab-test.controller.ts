import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { AbTestService } from './ab-test.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { CreateAbTestDto, UpdateAbTestDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('ab-test')
@Controller('ab-test')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AbTestController {
  constructor(private readonly abTestService: AbTestService) {}

  @Post()
  @ApiOperation({ summary: '创建 A/B 测试' })
  async create(@Body() dto: CreateAbTestDto) {
    return this.abTestService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: '获取 A/B 测试列表' })
  async findAll() {
    return this.abTestService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取 A/B 测试详情' })
  async findOne(@Param('id') id: string) {
    return this.abTestService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新 A/B 测试' })
  async update(@Param('id') id: string, @Body() dto: UpdateAbTestDto) {
    return this.abTestService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除 A/B 测试' })
  async remove(@Param('id') id: string) {
    return this.abTestService.remove(id);
  }
}
