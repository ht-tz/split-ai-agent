import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { AgentService } from './agent.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { CreateAgentDto, UpdateAgentDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('agents')
@Controller('agents')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

  @Post()
  @ApiOperation({ summary: '创建 Agent' })
  async create(@CurrentUser('sub') userId: string, @Body() dto: CreateAgentDto) {
    return this.agentService.create(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取 Agent 列表' })
  async findAll(@CurrentUser('sub') userId: string) {
    return this.agentService.findAll(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取 Agent 详情' })
  async findOne(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.agentService.findOne(userId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新 Agent' })
  async update(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateAgentDto
  ) {
    return this.agentService.update(userId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除 Agent' })
  async remove(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.agentService.remove(userId, id);
  }
}
