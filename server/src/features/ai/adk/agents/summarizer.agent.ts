import { z } from "zod";
import { adkRuntime } from "../../../../app/config/adk.js";

const summarizeAgentOutputSchema = z.object({
  summary: z.string().trim().min(1)
});

export const summarizerAgent = async (prompt: string, userId: string): Promise<string> => {
  const result = await adkRuntime.runWithTemporaryAgent<z.infer<typeof summarizeAgentOutputSchema>>({
    agentName: "summarizer",
    userId,
    systemInstruction:
      "You are a concise note summarization worker. Return valid JSON only. Summaries must be factual, brief, and limited to 2-3 sentences.",
    prompt,
    responseSchema: {
      type: "object",
      properties: {
        summary: { type: "string" }
      },
      required: ["summary"]
    }
  });

  return summarizeAgentOutputSchema.parse(result).summary;
};
