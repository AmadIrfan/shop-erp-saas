import { z } from "zod";
import * as dotenv from "dotenv";
import * as path from "path";

// Load environment variables across the monorepo hierarchy
dotenv.config({ path: path.resolve(process.cwd(), ".env") });
dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config();

const envSchema = z.object({
  DATABASE_URL: z
    .string({
      error: "FATAL: DATABASE_URL environment variable is required. Please set it in your .env file.",
    })
    .min(1, "FATAL: DATABASE_URL cannot be empty.")
    .regex(
      /^postgres(ql)?:\/\//,
      "FATAL: DATABASE_URL must be a valid PostgreSQL connection string starting with 'postgresql://' or 'postgres://'."
    ),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().optional(),
  SMS_GATEWAY_URL: z.string().optional(),
  SMS_GATEWAY_API_KEY: z.string().optional(),
  WHATSAPP_AUTH_DIR: z.string().optional(),
  BACKUP_ENCRYPTION_KEY: z.string().optional(),
  SUPABASE_URL: z.string().optional(),
  SUPABASE_ANON_KEY: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `  - [${i.path.join(".") || "ENV"}]: ${i.message}`).join("\n");
  const errorMessage = `\n========================================================\n❌ CRITICAL ENVIRONMENT CONFIGURATION ERROR:\n${issues}\n========================================================\n`;
  console.error(errorMessage);
  throw new Error(`Application startup aborted due to missing or invalid environment variables. ${parsed.error} `);
}

export const env = parsed.data;
export type DatabaseEnv = z.infer<typeof envSchema>;
