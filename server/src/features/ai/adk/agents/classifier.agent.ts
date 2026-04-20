import { z } from "zod";
import { adkRuntime } from "../../../../app/config/adk.js";
import type { ClassifyResult } from "../../ai.types.js";

const classifyAgentOutputSchema = z.object({
  label: z.enum(["todo", "idea", "note"]),
  confidence: z.number().min(0).max(1)
});

export const classifierAgent = async (prompt: string, userId: string): Promise<ClassifyResult> => {
  const result = await adkRuntime.runWithTemporaryAgent<z.infer<typeof classifyAgentOutputSchema>>({
    agentName: "classifier",
    userId,
    systemInstruction:
      "You are a note classification worker. Classify the note into exactly one label: todo, idea, or note. Return valid JSON only.",
    prompt,
    responseSchema: {
      type: "object",
      properties: {
        label: {
          type: "string",
          enum: ["todo", "idea", "note"]
        },
        confidence: {
          type: "number"
        }
      },
      required: ["label", "confidence"]
    }
  });

  return classifyAgentOutputSchema.parse(result);
};
