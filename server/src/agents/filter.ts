import { LlmAgent, Gemini } from "@google/adk";
import { z } from "zod/v4";
import { config } from "../config/env.js";

// ─────────────────────────────────────────────────────────────
// Zod Output Schema
// ─────────────────────────────────────────────────────────────

/** Schema for a single filter category. */
const JobFilterSchema = z.object({
  id: z
    .string()
    .describe("Lowercase, URL-safe identifier for the filter (e.g. 'frontend', 'data-science')"),
  label: z
    .string()
    .describe("Human-readable label for the filter (e.g. 'Frontend', 'Data Science')"),
  count: z.number().int().nonnegative().describe("The number of jobs that fall into this category"),
});

/** Top-level response schema — array of filters. */
export const JobFiltersOutputSchema = z.object({
  filters: z
    .array(JobFilterSchema)
    .describe("List of logical job categories found in the provided postings"),
});

// ─────────────────────────────────────────────────────────────
// System Instruction
// ─────────────────────────────────────────────────────────────
export const FILTER_AGENT_INSTRUCTION = `You are an expert recruitment analyst.
Your task is to analyze a list of job postings and generate filter categories that are **relevant to the candidate's skills**.

## GUIDELINES
1. You will receive the candidate's skills and a list of job postings pre-filtered to match their profile.
2. Generate categories that reflect the candidate's strengths and the types of roles they qualify for.
3. Categories should be skill-aligned groupings like technology stacks, role types, or domains the candidate is suited for (e.g., 'React & Frontend', 'Node.js Backend', 'Full-Stack .NET', 'DevOps & Cloud', 'Mobile Development').
4. Base category names on the overlap between the candidate's skills and the job requirements — NOT generic industry labels.
5. Each job MUST belong to exactly one primary category.
6. Only return categories that have at least one job.
7. Provide a URL-safe 'id' and a polished 'label' for each category.
8. Calculate the 'count' of jobs in each category accurately.

Return the results as a structured list of filters.`;

// ─────────────────────────────────────────────────────────────
// Agent Definition
// ─────────────────────────────────────────────────────────────

export const filterAgent = new LlmAgent({
  name: "job_filter_orchestrator",
  model: new Gemini({
    model: "gemini-2.0-flash",
    apiKey: config.googleApiKey,
  }),
  instruction: FILTER_AGENT_INSTRUCTION,
  description: "Analyzes job postings to generate dynamic category filters with counts.",
  outputSchema: JobFiltersOutputSchema,
  outputKey: "filters_output",
});

export default filterAgent;
