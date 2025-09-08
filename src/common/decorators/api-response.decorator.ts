import { applyDecorators } from '@nestjs/common';
import { ApiResponse, ApiResponseOptions } from '@nestjs/swagger';

export function ApiResponseSuccess(options?: ApiResponseOptions) {
  return applyDecorators(
    ApiResponse({
      status: 200,
      description: 'Success',
      ...options,
    }),
  );
}

export function ApiResponseError(status: number, description: string) {
  return applyDecorators(
    ApiResponse({
      status,
      description,
      schema: {
        type: 'object',
        properties: {
          statusCode: { type: 'number' },
          timestamp: { type: 'string' },
          path: { type: 'string' },
          method: { type: 'string' },
          error: { 
            oneOf: [
              { type: 'string' },
              { type: 'object' }
            ]
          },
        },
      },
    }),
  );
}