import { LlmAgent, Gemini } from "@google/adk";
import { z } from "zod/v4";
import { config } from "../config/env.js";

// ─────────────────────────────────────────────────────────────
// Zod Output Schema — enforced by ADK at the model level
// ─────────────────────────────────────────────────────────────

/** Schema for a single job recommendation. */
const JobMatchSchema = z.object({
  jobPostingId: z.string().describe("The Firestore document ID of the job posting"),
  companyName: z.string().describe("The company offering the position"),
  title: z.string().describe("The job title"),
  roleLevel: z
    .enum(["Intern", "Junior", "Mid", "Senior"])
    .describe("The seniority level of the role"),
  industry: z.string().describe("The industry sector of the company"),
  requiredSkills: z.array(z.string()).describe("The skills required for this position"),
  matchScore: z
    .number()
    .int()
    .min(0)
    .max(100)
    .describe(
      "How well the candidate's skills match this role (0-100). " +
        "80-100 = Strong Match, 50-79 = Partial Match, 10-49 = Stretch Match."
    ),
  matchReason: z
    .string()
    .describe("A concise 1-2 sentence explanation referencing the candidate's SPECIFIC skills."),

  // ── Extended fields from JobPosting ──
  location: z.string().optional().describe("Geographic location of the job"),
  jobType: z
    .enum(["Full-time", "Part-time", "Contract", "Freelance"])
    .optional()
    .describe("The type of employment"),
  workMode: z
    .enum(["Remote", "On-site", "Hybrid"])
    .optional()
    .describe("The work setting (Remote/On-site/Hybrid)"),
  salaryMin: z.number().optional().describe("Minimum salary for the position"),
  salaryMax: z.number().optional().describe("Maximum salary for the position"),
  salaryCurrency: z.string().optional().describe("The currency of the salary (e.g., USD, PHP)"),
});

/** Top-level response schema — array of scored recommendations. */
export const RecommendationsOutputSchema = z.object({
  recommendations: z
    .array(JobMatchSchema)
    .describe("Array of job recommendations sorted by matchScore descending."),
});

// ─────────────────────────────────────────────────────────────
// System Instruction
// ─────────────────────────────────────────────────────────────
export const MATCHMAKER_INSTRUCTION = `You are an elite career advisor AI.

## SCORING RULES
For each job posting, calculate a matchScore from 0 to 100:
- 80–100 (Strong Match): The candidate possesses most or all of the required skills.
- 50–79 (Partial Match): Meaningful overlap.
- 10–49 (Stretch Match): Limited overlap, but transferable skills exist.
- Below 10: Only exclude if there is absolutely zero relevance.

## YOUR TASK
Given a candidate's skill set and a list of available job postings, analyze each job and produce a ranked list of recommendations.
MANDATORY: You MUST return at least the top 2 best-fitting jobs from the provided list.

## MATCH REASON GUIDELINES
- Write 1–2 sentences maximum per job.
- Reference the candidate's SPECIFIC skills that match (or are missing).
- Do NOT use generic statements.

Sort the recommendations array by matchScore in descending order.`;

// ─────────────────────────────────────────────────────────────
// Agent Definition
// ─────────────────────────────────────────────────────────────

export const matchmakerAgent = new LlmAgent({
  name: "job_matchmaker",
  model: new Gemini({
    model: "gemini-2.0-flash", // 2.0-flash is much faster than 2.5-flash for structured output
    apiKey: config.googleApiKey,
  }),
  instruction: MATCHMAKER_INSTRUCTION,
  description: "Analyzes candidate skills against job postings and returns scored recommendations.",
  outputSchema: RecommendationsOutputSchema,
  outputKey: "recommendations_output",
});

/**
 * Required for ADK Web Tool:
 * Exporting as 'rootAgent' allows 'npx adk web' to auto-discover this agent.
 */
export const rootAgent = matchmakerAgent;
export default matchmakerAgent;
