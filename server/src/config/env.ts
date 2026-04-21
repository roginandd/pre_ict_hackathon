import { env } from "../app/config/env.js";

export const config = {
  nodeEnv: env.NODE_ENV,
  port: env.PORT,
  apiPrefix: "/api/v1",
  isDev: env.NODE_ENV === "development",
  isProd: env.NODE_ENV === "production",
  googleApiKey: env.GEMINI_API_KEY,
  geminiChatModel: env.GEMINI_MODEL,
  geminiTtsModel: env.GEMINI_MODEL,
  ttsVoice: process.env.GOOGLE_TTS_VOICE || "Kore",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173"
} as const;
