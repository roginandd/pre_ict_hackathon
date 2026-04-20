import { buildSummarizePrompt } from "../prompts/summarize.prompt.js";
import { summarizerAgent } from "../agents/summarizer.agent.js";
import { getUserProfileTool } from "../tools/get-user-profile.tool.js";
import { saveAiResultTool } from "../tools/save-ai-result.tool.js";
import type { SummarizeInput, SummarizeResult } from "../../ai.types.js";
import type { UsersService } from "../../../users/users.service.js";

type SummarizeWorkflowContext = {
  userId: string;
  usersService: UsersService;
};

export const summarizeNoteWorkflow = async (
  input: SummarizeInput,
  context: SummarizeWorkflowContext
): Promise<SummarizeResult> => {
  const profile = await getUserProfileTool(context.userId, context.usersService);
  const prompt = buildSummarizePrompt({
    text: input.text,
    userDisplayName: profile.displayName
  });

  const summary = await summarizerAgent(prompt, context.userId);

  await saveAiResultTool({
    userId: context.userId,
    kind: "summary",
    input: input.text,
    output: summary
  });

  return { summary };
};
