export type SummarizeInput = {
  text: string;
};

export type SummarizeResult = {
  summary: string;
};

export type ClassifyInput = {
  text: string;
};

export type ClassifyResult = {
  label: "todo" | "idea" | "note";
  confidence: number;
};
