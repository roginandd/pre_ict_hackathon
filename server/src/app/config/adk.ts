import { GoogleGenAI } from "@google/genai";
import { AppError } from "../../shared/errors/app.error.js";
import { logger } from "../../shared/utils/logger.js";
import { env } from "./env.js";

export type AdkContext = {
  userId: string;
};

export type AdkWorkflow<TInput, TOutput, TExtra extends object = object> = (
  input: TInput,
  context: AdkContext & TExtra
) => Promise<TOutput>;

type StructuredGenerationOptions = {
  agentName: string;
  userId: string;
  systemInstruction: string;
  prompt: string;
  responseSchema: Record<string, unknown>;
};

class TemporaryAdkAgent {
  private disposed = false;

  constructor(
    private readonly ai: GoogleGenAI,
    private readonly userId: string,
    private readonly agentName: string
  ) {
    logger.info("ADK temporary agent created", {
      userId,
      agentName
    });
  }

  async generateStructuredJson<T>({
    systemInstruction,
    prompt,
    responseSchema
  }: Omit<StructuredGenerationOptions, "agentName" | "userId">): Promise<T> {
    if (this.disposed) {
      throw new AppError(500, "adk_agent_disposed", "Temporary agent is no longer available");
    }

    try {
      const response = await this.ai.models.generateContent({
        model: env.GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema,
          temperature: 0.2
        }
      });

      const text = response.text?.trim();
      if (!text) {
        throw new AppError(502, "ai_provider_error", "Gemini returned an empty response");
      }

      return JSON.parse(text) as T;
    } catch (error) {
      logger.error("ADK temporary agent failed", {
        userId: this.userId,
        agentName: this.agentName,
        error
      });

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(502, "ai_provider_error", "Gemini request failed");
    }
  }

  dispose() {
    if (this.disposed) {
      return;
    }

    this.disposed = true;
    logger.info("ADK temporary agent disposed", {
      userId: this.userId,
      agentName: this.agentName
    });
  }
}

class AdkRuntime {
  private readonly ai = new GoogleGenAI({
    apiKey: env.GEMINI_API_KEY.trim()
  });

  run<TInput, TOutput, TExtra extends object = object>(
    workflow: AdkWorkflow<TInput, TOutput, TExtra>,
    input: TInput,
    context: AdkContext & TExtra
  ): Promise<TOutput> {
    return workflow(input, context);
  }

  async runWithTemporaryAgent<TOutput>({
    agentName,
    userId,
    systemInstruction,
    prompt,
    responseSchema
  }: StructuredGenerationOptions): Promise<TOutput> {
    const agent = new TemporaryAdkAgent(this.ai, userId, agentName);

    try {
      return await agent.generateStructuredJson<TOutput>({
        systemInstruction,
        prompt,
        responseSchema
      });
    } finally {
      agent.dispose();
    }
  }
}

export const adkRuntime = new AdkRuntime();
