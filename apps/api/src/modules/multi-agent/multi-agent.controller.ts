import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { MultiAgentService } from './multi-agent.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { CreateTeamDto, RunTeamDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('multi-agent')
@Controller('multi-agent')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MultiAgentController {
  constructor(private readonly multiAgentService: MultiAgentService) {}

  @Post('teams')
  @ApiOperation({ summary: '创建多智能体团队' })
  async createTeam(@Body() dto: CreateTeamDto) {
    return this.multiAgentService.createTeam(dto);
  }

  @Get('teams')
  @ApiOperation({ summary: '获取团队列表' })
  async getTeams() {
    return this.multiAgentService.getTeams();
  }

  @Get('teams/:id')
  @ApiOperation({ summary: '获取团队详情' })
  async getTeam(@Param('id') id: string) {
    return this.multiAgentService.getTeam(id);
  }

  @Delete('teams/:id')
  @ApiOperation({ summary: '删除团队' })
  async deleteTeam(@Param('id') id: string) {
    return this.multiAgentService.deleteTeam(id);
  }

  @Post('teams/:id/run')
  @ApiOperation({ summary: '运行多智能体团队' })
  async runTeam(@Param('id') teamId: string, @Body() dto: RunTeamDto) {
    return this.multiAgentService.runTeam(teamId, dto);
  }

  @Get('runs/:id')
  @ApiOperation({ summary: '获取运行详情' })
  async getRun(@Param('id') id: string) {
    return this.multiAgentService.getRun(id);
  }

  @Get('runs/:id/steps')
  @ApiOperation({ summary: '获取运行步骤' })
  async getRunSteps(@Param('id') id: string) {
    return this.multiAgentService.getRunSteps(id);
  }
}
