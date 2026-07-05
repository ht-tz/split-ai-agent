import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { ToolService } from './tool.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { CreateToolDto, UpdateToolDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('tools')
@Controller('tools')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ToolController {
  constructor(private readonly toolService: ToolService) {}

  @Post()
  @ApiOperation({ summary: '创建工具' })
  async create(@Body() dto: CreateToolDto) {
    return this.toolService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: '获取工具列表' })
  async findAll() {
    return this.toolService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取工具详情' })
  async findOne(@Param('id') id: string) {
    return this.toolService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新工具' })
  async update(@Param('id') id: string, @Body() dto: UpdateToolDto) {
    return this.toolService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除工具' })
  async remove(@Param('id') id: string) {
    return this.toolService.remove(id);
  }
}
