import { z } from "zod";
import { adkRuntime } from "../../../../app/config/adk.js";

const normalizationResultSchema = z.object({
  matches: z.array(
    z.object({
      rawText: z.string(),
      canonicalName: z.string().optional()
    })
  )
});

export type NormalizeCertificationsInput = {
  phrases: string[];
  canonicalNames: string[];
};

type NormalizeCertificationsContext = {
  userId: string;
};

export const normalizeCertificationsWorkflow = async (
  input: NormalizeCertificationsInput,
  context: NormalizeCertificationsContext
) => {
  if (input.phrases.length === 0 || input.canonicalNames.length === 0) {
    return { matches: [] };
  }

  const result = await adkRuntime.runWithTemporaryAgent<z.infer<typeof normalizationResultSchema>>({
    agentName: "certification-normalizer",
    userId: context.userId,
    systemInstruction:
      "You normalize certification text. Match each raw certification phrase to at most one canonical certification name from the allowed list. Do not invent new certification names. Return valid JSON only.",
    prompt: `Allowed canonical certifications:\n${input.canonicalNames
      .map((name) => `- ${name}`)
      .join("\n")}\n\nRaw certification phrases:\n${input.phrases
      .map((phrase) => `- ${phrase}`)
      .join("\n")}\n\nReturn one match per raw phrase. Use canonicalName only when the match is clearly supported by the phrase.`,
    responseSchema: {
      type: "object",
      properties: {
        matches: {
          type: "array",
          items: {
            type: "object",
            properties: {
              rawText: { type: "string" },
              canonicalName: { type: "string" }
            },
            required: ["rawText"]
          }
        }
      },
      required: ["matches"]
    }
  });

  return normalizationResultSchema.parse(result);
};
