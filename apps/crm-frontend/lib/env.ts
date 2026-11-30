import { z } from "zod";

const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_API_URL: z.string().default("http://127.0.0.1:4000/api"),
  NEXT_PUBLIC_APP_NAME: z.string().default("Shop POS"),
});

const clientSchema = z.object({
  NEXT_PUBLIC_API_URL: z.string().default("http://127.0.0.1:4000/api"),
  NEXT_PUBLIC_APP_NAME: z.string().default("Shop POS"),
});

const isServer = typeof window === "undefined";

function validateEnv() {
  if (isServer) {
    const parsedServer = serverSchema.safeParse(process.env);
    if (!parsedServer.success) {
      const issues = parsedServer.error.issues
        .map((i) => `  - [${i.path.join(".") || "ENV"}]: ${i.message}`)
        .join("\n");
      const errorMsg = `\n========================================================\n❌ CRITICAL CRM-FRONTEND ENVIRONMENT ERROR:\n${issues}\n========================================================\n`;
      console.error(errorMsg);
      throw new Error("Application startup aborted due to missing server environment variables.");
    }
    return parsedServer.data;
  }

  const parsedClient = clientSchema.safeParse({
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  });

  return {
    NODE_ENV: process.env.NODE_ENV || "development",
    NEXT_PUBLIC_API_URL: parsedClient.success
      ? parsedClient.data.NEXT_PUBLIC_API_URL
      : "http://127.0.0.1:4000/api",
    NEXT_PUBLIC_APP_NAME: parsedClient.success
      ? parsedClient.data.NEXT_PUBLIC_APP_NAME
      : "Shop POS",
  };
}

export const appEnv = validateEnv();
