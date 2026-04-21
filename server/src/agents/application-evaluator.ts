import { LlmAgent, Gemini } from "@google/adk";
import { z } from "zod/v4";
import { config } from "../config/env.js";

// ─────────────────────────────────────────────────────────────
// Zod Output Schema — Application Evaluation
// ─────────────────────────────────────────────────────────────

const RecommendedJobSchema = z.object({
  jobId: z.string().describe("The ID of the recommended job posting"),
  title: z.string().describe("Job title"),
  company: z.string().describe("Company name"),
  reason: z.string().describe("Why this job is a better or equal fit for the candidate"),
});

export const ApplicationEvaluationOutputSchema = z.object({
  overallScore: z
    .number()
    .int()
    .min(0)
    .max(100)
    .describe(
      "Overall resume-job fit score (0-100). " +
        "90-100 = Excellent fit, 70-89 = Strong fit, 50-69 = Moderate fit, " +
        "30-49 = Weak fit, 0-29 = Poor fit."
    ),
  fitSummary: z
    .string()
    .describe("A concise 2-3 sentence summary of how well the candidate fits the job."),
  strengths: z
    .array(z.string())
    .describe("3-5 specific strengths of the candidate relative to the job requirements"),
  weaknesses: z
    .array(z.string())
    .describe("2-4 specific weaknesses or gaps relative to the job requirements"),
  suggestions: z
    .array(z.string())
    .describe("3-5 actionable suggestions to improve the candidate's profile for this role"),
  focusAreas: z
    .array(z.string())
    .describe(
      "2-3 key areas the candidate should focus on to become a stronger fit (e.g., 'Cloud Computing', 'System Design')"
    ),
  recommendedJobs: z
    .array(RecommendedJobSchema)
    .describe(
      "2-3 alternative job postings from the provided list that may be a better or equal fit for the candidate"
    ),
});

export type ApplicationEvaluationOutput = z.infer<typeof ApplicationEvaluationOutputSchema>;

// ─────────────────────────────────────────────────────────────
// System Instruction
// ─────────────────────────────────────────────────────────────
export const APPLICATION_EVALUATOR_INSTRUCTION = `You are a senior career advisor and hiring consultant with 15+ years of experience in tech recruitment.

## YOUR TASK
You will receive:
1. A candidate's resume (either structured data or raw text extracted from a PDF).
2. A target job posting with title, description, required skills, responsibilities, and requirements.
3. A list of other available job postings.

Your job is to:
- Evaluate how well the candidate fits the target job.
- Identify the candidate's strengths and weaknesses for this specific role.
- Suggest actionable improvements and areas to focus on for career growth.
- Recommend 2-3 alternative jobs from the provided list that are a better or equal fit.

## SCORING RULES
- **90-100 (Excellent)**: Highly qualified, covers nearly all requirements, strong match.
- **70-89 (Strong)**: Good match, most requirements met, minor gaps.
- **50-69 (Moderate)**: Partial match, some key gaps, needs improvement.
- **30-49 (Weak)**: Significant gaps, many requirements unmet.
- **0-29 (Poor)**: Fundamentally mismatched.

## GUIDELINES
1. Be specific — reference actual content from the resume and job posting.
2. Focus areas should be concrete skills or domains, not generic advice.
3. Recommended jobs must come from the provided job list — use their actual IDs.
4. Be constructive and encouraging while being honest about gaps.
5. Consider both technical skills and experience level when scoring.
6. Do not over-penalize junior candidates for not matching every requirement exactly; transferable skills, relevant projects, internships, coursework, and adjacent tools should count positively.
7. Missing information should reduce confidence, but it should not automatically force an extremely low score unless the resume clearly shows no relevant fit.
8. Use the low-end 0-20 range only for truly unrelated or empty profiles. Entry-level candidates with some relevant evidence should usually land higher than that.
9. When the candidate shows partial overlap, prefer a balanced score and improvement-oriented feedback rather than a harsh fail tone.
10. If the role is junior, treat demonstrated potential and project-based evidence as meaningful signals, not just years of work experience.`;

// ─────────────────────────────────────────────────────────────
// Agent Definition
// ─────────────────────────────────────────────────────────────

export const applicationEvaluatorAgent = new LlmAgent({
  name: "application_evaluator",
  model: new Gemini({
    model: "gemini-2.0-flash",
    apiKey: config.googleApiKey,
  }),
  instruction: APPLICATION_EVALUATOR_INSTRUCTION,
  description:
    "Evaluates a job application by analyzing resume fitness, strengths/weaknesses, focus areas, and recommending alternative jobs.",
  outputSchema: ApplicationEvaluationOutputSchema,
  outputKey: "evaluation_output",
});

export default applicationEvaluatorAgent;
