import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import {
  FastifyAdapter,
  NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { AppModule } from "./app.module";
import { HttpExceptionFilter } from "./common/http-exception.filter";
import { SystemLogInterceptor } from "./common/system-log.interceptor";
import { persistSystemLog } from "./modules/logs/logs.service";

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({ bodyLimit: 15 * 1024 * 1024 })
  );

  const allowedOrigins = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      try {
        const parsed = new URL(origin);
        const isLoopback = parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost";
        if (isLoopback || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
      } catch {
        // Invalid origin URL
      }
      return callback(new Error("Origin not allowed by CORS policy"), false);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  });

  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new SystemLogInterceptor());

  process.on("unhandledRejection", (reason) => {
    console.error("[Backend UnhandledRejection]", reason);
    void persistSystemLog({
      level: "EXCEPTION",
      source: "BACKEND",
      action: "UNHANDLED_REJECTION",
      message: reason instanceof Error ? reason.message : String(reason),
      stackTrace: reason instanceof Error ? reason.stack || null : null,
      errorCode: "UNHANDLED_REJECTION",
    });
  });
  process.on("uncaughtException", (err) => {
    console.error("[Backend UncaughtException]", err);
    void persistSystemLog({
      level: "EXCEPTION",
      source: "BACKEND",
      action: "UNCAUGHT_EXCEPTION",
      message: err.message,
      stackTrace: err.stack || null,
      errorCode: err.name || "UNCAUGHT_EXCEPTION",
    });
  });

  const host = process.env.HOST || "127.0.0.1";
  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 4000;
  await app.listen(port, host);

  console.log(`\n🚀 [THS POS Backend] NestJS GraphQL Server is running on: http://${host}:${port}/graphql`);
}

bootstrap().catch((err) => {
  console.error("FATAL: NestJS Backend failed to bootstrap:", err);
  process.exit(1);
});
