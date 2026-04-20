export const buildSummarizePrompt = (input: { text: string; userDisplayName?: string }) => {
  const userPrefix = input.userDisplayName ? `User: ${input.userDisplayName}\n` : "";
  return `${userPrefix}Summarize the following note in 2-3 concise sentences:\n\n${input.text}`;
};
