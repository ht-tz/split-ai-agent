import { Controller, Get, Patch, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { UserService } from './user.service';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { UpdateProfileDto, ChangePasswordDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('profile')
  @ApiOperation({ summary: '获取用户资料' })
  async getProfile(@CurrentUser('sub') userId: string) {
    return this.userService.getProfile(userId);
  }

  @Patch('profile')
  @ApiOperation({ summary: '更新用户资料' })
  async updateProfile(@CurrentUser('sub') userId: string, @Body() dto: UpdateProfileDto) {
    return this.userService.updateProfile(userId, dto);
  }

  @Patch('password')
  @ApiOperation({ summary: '修改密码' })
  async changePassword(@CurrentUser('sub') userId: string, @Body() dto: ChangePasswordDto) {
    return this.userService.changePassword(userId, dto);
  }

  @Get('api-keys')
  @ApiOperation({ summary: '获取 API Key 列表' })
  async getApiKeys(@CurrentUser('sub') userId: string) {
    return this.userService.getApiKeys(userId);
  }

  @Post('api-keys')
  @ApiOperation({ summary: '创建 API Key' })
  async createApiKey(@CurrentUser('sub') userId: string, @Body('name') name: string) {
    return this.userService.createApiKey(userId, name);
  }

  @Delete('api-keys/:id')
  @ApiOperation({ summary: '删除 API Key' })
  async deleteApiKey(@CurrentUser('sub') userId: string, @Param('id') keyId: string) {
    return this.userService.deleteApiKey(userId, keyId);
  }
}
