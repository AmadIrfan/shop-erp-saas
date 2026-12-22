import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { GqlExecutionContext } from "@nestjs/graphql";
import { Observable, tap, catchError, throwError } from "rxjs";
import { persistSystemLog } from "@/modules/logs/logs.service";

const SKIP_OPERATIONS = new Set(["systemLogs", "systemLogById", "createSystemLog", "clearSystemLogs"]);

@Injectable()
export class SystemLogInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const start = Date.now();
    const ctxType = context.getType<string>();

    if (ctxType === "graphql") {
      const gqlCtx = GqlExecutionContext.create(context);
      const info = gqlCtx.getInfo<{ fieldName?: string; parentType?: { name?: string } }>();
      const fieldName = info?.fieldName || "unknown";
      const opType = info?.parentType?.name || "Query";
      const args = gqlCtx.getArgs<Record<string, unknown>>();

      if (SKIP_OPERATIONS.has(fieldName)) return next.handle();

      return next.handle().pipe(
        tap(() => {
          if (opType === "Mutation") {
            void persistSystemLog({
              level: "SUCCESS",
              source: "BACKEND",
              action: `GQL_${fieldName.toUpperCase()}`,
              message: `GraphQL mutation ${fieldName} completed successfully`,
              httpMethod: "GRAPHQL",
              routePath: `/graphql#${fieldName}`,
              statusCode: 200,
              durationMs: Date.now() - start,
              metadata: { operationType: opType, args },
            });
          }
        }),
        catchError((err: unknown) => {
          const message = err instanceof Error ? err.message : String(err);
          const stackTrace = err instanceof Error ? err.stack || null : null;
          void persistSystemLog({
            level: "EXCEPTION",
            source: "BACKEND",
            action: `GQL_${fieldName.toUpperCase()}`,
            message,
            httpMethod: "GRAPHQL",
            routePath: `/graphql#${fieldName}`,
            statusCode: 500,
            durationMs: Date.now() - start,
            errorCode: err instanceof Error ? err.name : "GRAPHQL_ERROR",
            stackTrace,
            metadata: { operationType: opType, args },
          });
          return throwError(() => err);
        })
      );
    }

    const req = context.switchToHttp().getRequest<{ method?: string; url?: string; body?: Record<string, unknown> }>();
    const method = req?.method || "GET";
    const url = req?.url || "/";

    if (url.startsWith("/api/logs")) return next.handle();

    return next.handle().pipe(
      tap(() => {
        if (method !== "GET" && method !== "OPTIONS" && method !== "HEAD") {
          void persistSystemLog({
            level: "SUCCESS",
            source: "BACKEND",
            action: `HTTP_${method}_${url.split("?")[0]}`,
            message: `${method} ${url.split("?")[0]} succeeded`,
            httpMethod: method,
            routePath: url,
            statusCode: 200,
            durationMs: Date.now() - start,
            metadata: req?.body ? { body: req.body } : null,
          });
        }
      })
    );
  }
}
