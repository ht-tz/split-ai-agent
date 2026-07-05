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
import { ExperienceService } from './experience.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { CreateExperienceDto, UpdateExperienceDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('experiences')
@Controller('experiences')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ExperienceController {
  constructor(private readonly experienceService: ExperienceService) {}

  @Post()
  @ApiOperation({ summary: '创建经验案例' })
  async create(@CurrentUser('sub') userId: string, @Body() dto: CreateExperienceDto) {
    return this.experienceService.create(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: '获取经验案例列表' })
  async findAll(@CurrentUser('sub') userId: string, @Query('category') category?: string) {
    return this.experienceService.findAll(userId, category);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取经验案例详情' })
  async findOne(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.experienceService.findOne(userId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新经验案例' })
  async update(
    @CurrentUser('sub') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateExperienceDto
  ) {
    return this.experienceService.update(userId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除经验案例' })
  async remove(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.experienceService.remove(userId, id);
  }
}
