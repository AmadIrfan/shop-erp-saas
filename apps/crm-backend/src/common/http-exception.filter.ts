import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import type { FastifyReply, FastifyRequest } from "fastify";
import { persistSystemLog } from "@/modules/logs/logs.service";

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    if (host.getType<string>() === "graphql") {
      throw exception;
    }

    const ctx = host.switchToHttp();
    const response = ctx.getResponse<FastifyReply>();
    const request = ctx.getRequest<FastifyRequest>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = "Internal server error";

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      message =
        typeof res === "string"
          ? res
          : (res as { message?: string | string[] }).message
          ? Array.isArray((res as { message?: string[] }).message)
            ? (res as { message: string[] }).message.join(", ")
            : String((res as { message: string }).message)
          : exception.message;
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      console.error("[NestJS Error Caught]:", exception);
    }

    if (!request.url.startsWith("/api/logs") && request.url !== "/favicon.ico") {
      void persistSystemLog({
        level: status >= HttpStatus.INTERNAL_SERVER_ERROR ? "EXCEPTION" : "ERROR",
        source: "BACKEND",
        action: `HTTP_${request.method}_${request.url.split("?")[0]}`,
        message,
        httpMethod: request.method,
        routePath: request.url,
        statusCode: status,
        errorCode: exception instanceof Error ? exception.name : `HTTP_${status}`,
        stackTrace: exception instanceof Error ? exception.stack || null : null,
        metadata: {
          query: (request.query as Record<string, unknown>) || undefined,
          body: (request.body as Record<string, unknown>) || undefined,
        },
      });
    }

    response.status(status).send({
      success: false,
      error: message,
    });
  }
}
