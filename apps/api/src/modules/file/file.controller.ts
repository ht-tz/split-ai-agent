import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { FileService } from './file.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('files')
@Controller('files')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FileController {
  constructor(private readonly fileService: FileService) {}

  @Post('upload')
  @ApiOperation({ summary: '上传文件' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } },
  })
  @UseInterceptors(FileInterceptor('file'))
  async upload(@CurrentUser('sub') userId: string, @UploadedFile() file: any) {
    return this.fileService.upload(userId, file);
  }

  @Get()
  @ApiOperation({ summary: '获取文件列表' })
  async findAll(@CurrentUser('sub') userId: string) {
    return this.fileService.findAll(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取文件详情' })
  async findOne(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.fileService.findOne(userId, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除文件' })
  async remove(@CurrentUser('sub') userId: string, @Param('id') id: string) {
    return this.fileService.remove(userId, id);
  }
}
