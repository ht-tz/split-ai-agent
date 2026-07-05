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
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { MemoryService } from './memory.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { CreateMemoryDto, UpdateMemoryDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('memory')
@Controller('memory')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MemoryController {
  constructor(private readonly memoryService: MemoryService) {}

  @Post()
  @ApiOperation({ summary: '创建记忆' })
  async create(@CurrentUser('sub') userId: string, @Body() dto: CreateMemoryDto) {
    return this.memoryService.create(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取记忆列表' })
  async findAll(@CurrentUser('sub') userId: string, @Query('kind') kind?: string) {
    return this.memoryService.findAll(userId, kind);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取记忆详情' })
  async findOne(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.memoryService.findOne(userId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新记忆' })
  async update(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateMemoryDto
  ) {
    return this.memoryService.update(userId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除记忆' })
  async remove(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.memoryService.remove(userId, id);
  }
}
