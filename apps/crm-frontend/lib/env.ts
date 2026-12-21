import { z } from "zod";

const serverSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_API_URL: z.string().min(1, "NEXT_PUBLIC_API_URL must be set in .env"),
  NEXT_PUBLIC_GRAPHQL_URL: z.string().optional(),
  NEXT_PUBLIC_APP_NAME: z.string().default("Shop POS"),
});

const clientSchema = z.object({
  NEXT_PUBLIC_API_URL: z.string().min(1, "NEXT_PUBLIC_API_URL must be set in .env"),
  NEXT_PUBLIC_GRAPHQL_URL: z.string().optional(),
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
      throw new Error(`CRM-FRONTEND Environment Error:\n${issues}`);
    }
    return parsedServer.data;
  }

  const parsedClient = clientSchema.safeParse({
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_GRAPHQL_URL: process.env.NEXT_PUBLIC_GRAPHQL_URL,
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  });

  if (!parsedClient.success) {
    throw new Error("NEXT_PUBLIC_API_URL is missing from environment configuration.");
  }

  return {
    NODE_ENV: process.env.NODE_ENV || "development",
    NEXT_PUBLIC_API_URL: parsedClient.data.NEXT_PUBLIC_API_URL,
    NEXT_PUBLIC_GRAPHQL_URL: parsedClient.data.NEXT_PUBLIC_GRAPHQL_URL,
    NEXT_PUBLIC_APP_NAME: parsedClient.data.NEXT_PUBLIC_APP_NAME,
  };
}

export const appEnv = validateEnv();
