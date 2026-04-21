import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  GOOGLE_CALLBACK_URL: z.string().url(),
  SESSION_SECRET: z.string().min(16),
  JWT_SECRET: z.string().min(16),
  JWT_EXPIRES_IN: z.string().min(1).default("7d"),
  GEMINI_API_KEY: z.string().min(1),
  GEMINI_MODEL: z.string().min(1).default("gemini-2.5-flash"),
  ONLINECOMPILER_API_KEY: z.string().min(1).optional(),
  ONLINECOMPILER_BASE_URL: z.string().url().default("https://api.onlinecompiler.io"),
  FIREBASE_SERVICE_ACCOUNT_PATH: z.string().min(1),
  AWS_REGION: z.string().min(1),
  AWS_ACCESS_KEY_ID: z.string().min(1),
  AWS_SECRET_ACCESS_KEY: z.string().min(1),
  AWS_S3_BUCKET_NAME: z.string().min(1),
  AWS_CLOUDFRONT_BASE_URL: z.string().url(),
  AWS_PRESIGNED_UPLOAD_EXPIRATION_MINUTES: z.coerce.number().int().positive().default(10),
  SWAGGER_BEARER_TOKEN: z.string().min(16).optional(),
  SWAGGER_BEARER_USER_ID: z.string().min(1).optional()
});

const parsedEnv = envSchema.parse(process.env);

export const env = parsedEnv;
