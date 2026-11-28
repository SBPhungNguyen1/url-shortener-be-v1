import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Response } from 'express';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponseDto } from '../base/dto/api-response.dto.js';
import { SKIP_TRANSFORM_KEY } from '../decorators/skip-transform.decorator.js';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  ApiResponseDto<T>
> {
  constructor(private readonly reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponseDto<T>> {
    const skipTransform = this.reflector.getAllAndOverride<boolean>(
      SKIP_TRANSFORM_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (skipTransform) {
      return next.handle() as Observable<ApiResponseDto<T>>;
    }

    const response = context.switchToHttp().getResponse<Response>();
    const statusCode = response.statusCode;

    return next
      .handle()
      .pipe(
        map((data: T) => new ApiResponseDto<T>(statusCode, 'Success', data)),
      );
  }
}
