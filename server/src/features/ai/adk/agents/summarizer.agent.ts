export const summarizerAgent = async (prompt: string): Promise<string> => {
  const note = prompt.split("\n\n").slice(1).join("\n\n").trim();
  const normalized = note.replace(/\s+/g, " ").trim();

  if (!normalized) {
    return "No content to summarize.";
  }

  const sentences = normalized.split(/(?<=[.!?])\s+/);
  const summary = sentences.slice(0, 2).join(" ").trim();
  return summary || normalized.slice(0, 180);
};
