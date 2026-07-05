import { applyDecorators } from '@nestjs/common';
import { ApiOperation, ApiResponse as SwaggerApiResponse, ApiBearerAuth } from '@nestjs/swagger';

export function ApiAuth() {
  return applyDecorators(ApiBearerAuth());
}

export function ApiSuccessResponse(description: string, status = 200) {
  return SwaggerApiResponse({
    status,
    description,
    schema: {
      properties: {
        success: { type: 'boolean', example: true },
        data: { type: 'object' },
        message: { type: 'string' },
      },
    },
  });
}

export function ApiPaginatedResponse(description: string) {
  return SwaggerApiResponse({
    status: 200,
    description,
    schema: {
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          properties: {
            items: { type: 'array', items: { type: 'object' } },
            total: { type: 'number' },
            page: { type: 'number' },
            pageSize: { type: 'number' },
          },
        },
      },
    },
  });
}

export function ApiErrorResponse(status: number, description: string) {
  return SwaggerApiResponse({
    status,
    description,
    schema: {
      properties: {
        success: { type: 'boolean', example: false },
        error: {
          properties: {
            code: { type: 'string' },
            message: { type: 'string' },
            details: { type: 'array', items: { type: 'object' } },
          },
        },
      },
    },
  });
}
