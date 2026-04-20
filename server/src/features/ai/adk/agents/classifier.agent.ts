import type { ClassifyResult } from "../../ai.types.js";

export const classifierAgent = async (prompt: string): Promise<ClassifyResult> => {
  const text = prompt.toLowerCase();

  if (text.includes("todo") || text.includes("must") || text.includes("deadline")) {
    return { label: "todo", confidence: 0.85 };
  }

  if (text.includes("idea") || text.includes("maybe") || text.includes("could")) {
    return { label: "idea", confidence: 0.8 };
  }

  return { label: "note", confidence: 0.72 };
};
