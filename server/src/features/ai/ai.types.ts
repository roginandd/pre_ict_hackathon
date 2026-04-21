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

export type GetAiRoleInput = {
  jobPostingId: string;
};

export type GetAiRoleResult = {
  role: string;
  persona: "hr";
  systemInstruction: string;
  jobPosting: {
    id: string;
    title: string;
    companyName: string;
    roleLevel: string;
    industry: string;
    requiredSkills: string[];
  };
};
