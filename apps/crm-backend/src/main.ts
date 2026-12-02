import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import {
  FastifyAdapter,
  NestFastifyApplication,
} from "@nestjs/platform-fastify";
import { AppModule } from "./app.module";
import { HttpExceptionFilter } from "./common/http-exception.filter";

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter()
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

  process.on("unhandledRejection", (reason) => {
    console.error("[Backend UnhandledRejection]", reason);
  });
  process.on("uncaughtException", (err) => {
    console.error("[Backend UncaughtException]", err);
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
