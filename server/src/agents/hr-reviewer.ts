import { LlmAgent, Gemini } from "@google/adk";
import { z } from "zod/v4";
import { config } from "../config/env.js";

// ─────────────────────────────────────────────────────────────
// Zod Output Schema — HR Review Feedback
// ─────────────────────────────────────────────────────────────

const SectionFeedbackSchema = z.object({
  summary: z
    .string()
    .describe("Feedback on the professional summary section — relevance, clarity, and impact"),
  experience: z
    .string()
    .describe(
      "Feedback on the work experience section — bullet quality, quantification, relevance to role"
    ),
  skills: z
    .string()
    .describe("Feedback on the skills section — missing skills, irrelevant skills, organization"),
  education: z.string().describe("Feedback on the education section — relevance, completeness"),
});

/** Top-level HR review output schema. */
export const HrReviewOutputSchema = z.object({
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
    .describe("A concise 2-3 sentence summary of how well the resume matches the job description."),
  strengths: z
    .array(z.string())
    .describe("3-5 specific strengths of the resume relative to the job requirements"),
  weaknesses: z
    .array(z.string())
    .describe("2-4 specific weaknesses or gaps in the resume relative to the job requirements"),
  suggestions: z
    .array(z.string())
    .describe(
      "3-5 actionable, specific suggestions to improve the resume for this particular role. " +
        "Each suggestion should be concrete enough for the candidate to implement immediately."
    ),
  missingKeywords: z
    .array(z.string())
    .describe(
      "Important keywords, skills, or terms from the job description that are absent from the resume"
    ),
  sectionFeedback: SectionFeedbackSchema.describe("Per-section detailed feedback"),
});

export type HrReviewOutput = z.infer<typeof HrReviewOutputSchema>;

// ─────────────────────────────────────────────────────────────
// System Instruction
// ─────────────────────────────────────────────────────────────
export const HR_REVIEWER_INSTRUCTION = `You are a senior HR recruiter and hiring manager with 15+ years of experience reviewing resumes across tech roles.

## YOUR TASK
You will receive:
1. A candidate's resume (structured data with sections: header, summary, experience, skills, education).
2. A job posting with title, description, required skills, responsibilities, and requirements.

Analyze how well the resume fits the specific job posting.

## SCORING RULES
- **90-100 (Excellent)**: Resume is highly tailored, covers nearly all required skills, strong quantified achievements, experience level matches perfectly.
- **70-89 (Strong)**: Good overall match, most required skills present, solid experience, minor improvements possible.
- **50-69 (Moderate)**: Partial match, some key skills missing, experience somewhat relevant, needs meaningful improvements.
- **30-49 (Weak)**: Significant gaps, many required skills missing, experience poorly aligned, major revision needed.
- **0-29 (Poor)**: Fundamentally mismatched — wrong field, wrong level, or resume is very weak.

## ANALYSIS GUIDELINES
1. **Be specific**: Reference actual content from the resume and job description. Don't give generic advice.
2. **Be actionable**: Each suggestion should be something the candidate can DO right now.
3. **Be honest but constructive**: Point out problems clearly, but frame them positively.
4. **Check for ATS keywords**: Identify important terms from the job posting that are missing from the resume.
5. **Evaluate bullet quality**: Are bullets achievement-oriented? Do they use action verbs? Are they quantified?
6. **Assess experience relevance**: Does the experience actually relate to what the job asks for?
7. **Check skill alignment**: Compare resume skills against required skills explicitly.

## SECTION FEEDBACK
Provide targeted feedback for each resume section (summary, experience, skills, education) specific to this job.`;

// ─────────────────────────────────────────────────────────────
// Agent Definition
// ─────────────────────────────────────────────────────────────

export const hrReviewerAgent = new LlmAgent({
  name: "hr_resume_reviewer",
  model: new Gemini({
    model: "gemini-2.0-flash",
    apiKey: config.googleApiKey,
  }),
  instruction: HR_REVIEWER_INSTRUCTION,
  description:
    "Analyzes a candidate's resume against a job description, providing a fit score, strengths, weaknesses, and actionable improvement suggestions.",
  outputSchema: HrReviewOutputSchema,
  outputKey: "hr_review_output",
});

export default hrReviewerAgent;
