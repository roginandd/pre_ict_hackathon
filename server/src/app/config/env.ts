import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  GOOGLE_CALLBACK_URL: z.string().url(),
  SESSION_SECRET: z.string().min(16),
  FIREBASE_SERVICE_ACCOUNT_PATH: z.string().min(1),
  SWAGGER_BEARER_TOKEN: z.string().min(16).optional(),
  SWAGGER_BEARER_USER_ID: z.string().min(1).optional()
});

const parsedEnv = envSchema.parse(process.env);

export const env = parsedEnv;
