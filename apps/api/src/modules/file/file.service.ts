import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { PrismaService } from '../../core/prisma/prisma.service';

@Injectable()
export class FileService {
  constructor(private prisma: PrismaService) {}

  async upload(userId: string, file: any) {
    return this.prisma.file.create({
      data: {
        name: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        path: file.path,
        userId,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.file.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const file = await this.prisma.file.findUnique({
      where: { id },
    });

    if (!file) {
      throw new NotFoundException('文件不存在');
    }

    if (file.userId !== userId) {
      throw new ForbiddenException('无权访问该文件');
    }

    return file;
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);

    await this.prisma.file.delete({ where: { id } });
    return { message: '文件已删除' };
  }
}
