import type { ExceptionFilter, ArgumentsHost} from '@nestjs/common';
import { Catch, HttpStatus } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Response } from 'express';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.BAD_REQUEST;
    let message = '数据库操作失败';
    let code = 'DATABASE_ERROR';

    switch (exception.code) {
      case 'P2002':
        status = HttpStatus.CONFLICT;
        message = `唯一性约束冲突: ${exception.meta?.target}`;
        code = 'UNIQUE_CONSTRAINT';
        break;
      case 'P2025':
        status = HttpStatus.NOT_FOUND;
        message = '记录不存在';
        code = 'NOT_FOUND';
        break;
      case 'P2003':
        status = HttpStatus.BAD_REQUEST;
        message = '外键约束失败';
        code = 'FOREIGN_KEY_CONSTRAINT';
        break;
    }

    response.status(status).json({
      success: false,
      error: {
        code,
        message,
      },
    });
  }
}
