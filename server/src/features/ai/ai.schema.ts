import { z } from "zod";

const noteTextSchema = z.string().trim().min(1).max(8000);

export const summarizeSchema = z.object({
  text: noteTextSchema
});

export const classifySchema = z.object({
  text: noteTextSchema
});

export const aiRoleParamsSchema = z.object({
  jobPostingId: z.string().trim().min(1)
});
