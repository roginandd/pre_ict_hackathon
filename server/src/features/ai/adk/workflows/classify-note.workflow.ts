import { buildClassifyPrompt } from "../prompts/classify.prompt.js";
import { classifierAgent } from "../agents/classifier.agent.js";
import { saveAiResultTool } from "../tools/save-ai-result.tool.js";
import type { ClassifyInput, ClassifyResult } from "../../ai.types.js";

type ClassifyWorkflowContext = {
  userId: string;
};

export const classifyNoteWorkflow = async (
  input: ClassifyInput,
  context: ClassifyWorkflowContext
): Promise<ClassifyResult> => {
  const prompt = buildClassifyPrompt(input.text);
  const result = await classifierAgent(prompt, context.userId);

  await saveAiResultTool({
    userId: context.userId,
    kind: "classification",
    input: input.text,
    output: JSON.stringify(result)
  });

  return result;
};
