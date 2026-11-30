import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from "@nestjs/common";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";

export interface ApiResponseWrapper<T> {
  success: true;
  data: T;
  message?: string;
}

@Injectable()
export class ResponseTransformInterceptor<T>
  implements NestInterceptor<T, ApiResponseWrapper<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler
  ): Observable<ApiResponseWrapper<T>> {
    return next.handle().pipe(
      map((data: T) => ({
        success: true,
        data,
      }))
    );
  }
}

