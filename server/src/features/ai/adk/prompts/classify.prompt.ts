export const buildClassifyPrompt = (text: string) => {
  return `Classify the note into one label: todo, idea, note.\n\nNote:\n${text}`;
};
