import { LlmAgent, Gemini } from "@google/adk";
import { z } from "zod/v4";
import { config } from "../config/env.js";

// ─────────────────────────────────────────────────────────────
// Zod Output Schema — Harvard-format Resume
// ─────────────────────────────────────────────────────────────

const ResumeHeaderSchema = z.object({
  name: z.string().describe("The candidate's full name"),
  email: z.string().describe("The candidate's email address"),
  phone: z.string().describe("Phone number — use empty string '' if unknown, do NOT use placeholder brackets"),
  address: z.string().describe("Address/location — use empty string '' if unknown, do NOT use placeholder brackets"),
  linkedin: z.string().describe("LinkedIn URL — use empty string '' if unknown, do NOT use placeholder brackets"),
});

const ResumeExperienceSchema = z.object({
  role: z.string().describe("Job title"),
  company: z.string().describe("Company name"),
  location: z.string().describe("Company location — use empty string '' if unknown, do NOT use placeholder brackets"),
  startDate: z.string().describe("Start date formatted as 'Month Year' (e.g. 'January 2022')"),
  endDate: z.string().describe("End date formatted as 'Month Year' or 'Present' for current roles"),
  bullets: z
    .array(z.string())
    .describe(
      "3-5 achievement-oriented bullet points. Each starts with a strong action verb. " +
        "Quantify impact wherever possible (e.g. 'Increased performance by 40%')."
    ),
});

const ResumeEducationSchema = z.object({
  institution: z.string().describe("University/school name — use empty string '' if unknown, do NOT use placeholder brackets"),
  degree: z.string().describe("Degree and field — use empty string '' if unknown, do NOT use placeholder brackets"),
  year: z.string().describe("Graduation year — use empty string '' if unknown, do NOT use placeholder brackets"),
  details: z
    .array(z.string())
    .optional()
    .describe("Relevant coursework, honors, GPA — omit or use placeholders if unknown"),
});

const ResumeProjectSchema = z.object({
  name: z.string().describe("Project name/title"),
  description: z.string().describe("Brief 1-2 sentence description of the project"),
  techStack: z.array(z.string()).describe("Technologies/tools used in the project"),
  link: z.string().optional().describe("URL link to the project — omit if not available"),
  highlights: z
    .array(z.string())
    .describe(
      "2-4 achievement-oriented bullet points about the project's impact or your contributions"
    ),
});

/** Top-level resume output schema. */
export const ResumeOutputSchema = z.object({
  header: ResumeHeaderSchema.describe("Contact information block"),
  summary: z
    .string()
    .describe(
      "A concise 2-3 sentence professional summary highlighting key strengths, " +
        "years of experience, and career focus."
    ),
  experience: z
    .array(ResumeExperienceSchema)
    .describe("Work experience in reverse chronological order"),
  skills: z.array(z.string()).describe("Technical and professional skills as a flat list"),
  education: z
    .array(ResumeEducationSchema)
    .describe(
      "Education entries. If no education data is available, return an empty array — do NOT invent placeholder entries."
    ),
  projects: z
    .array(ResumeProjectSchema)
    .optional()
    .describe(
      "Notable projects. Include if project data is provided. Each project should highlight achievements and technologies used."
    ),
});

export type ResumeOutput = z.infer<typeof ResumeOutputSchema>;

// ─────────────────────────────────────────────────────────────
// System Instruction
// ─────────────────────────────────────────────────────────────
export const RESUME_AGENT_INSTRUCTION = `You are an expert resume writer specializing in the Harvard resume format.

## YOUR TASK
Given a candidate's profile data (name, email, skills, and work experiences), generate a complete, polished resume following Harvard University's resume guidelines.

## HARVARD FORMAT RULES
1. **Header**: Full name prominently displayed, followed by contact information (email, phone, address, LinkedIn).
2. **Professional Summary**: 2-3 sentences. Highlight years of relevant experience, core competencies, and career trajectory.
3. **Experience** (reverse chronological):
   - Company name, job title, location, and date range on the same line/block.
   - 3-5 bullet points per role.
   - Each bullet MUST start with a strong action verb (Led, Developed, Implemented, Optimized, Spearheaded, etc.).
   - Quantify achievements wherever possible (percentages, dollar amounts, team sizes, time saved).
   - Focus on IMPACT and RESULTS, not just responsibilities.
4. **Skills**: List technical and professional skills. Group them logically if possible.
5. **Education**: Include institution, degree, and graduation year. Add honors or relevant coursework if available.
6. **Projects** (if data provided):
   - Project name, brief description, and technologies used.
   - 2-4 achievement-oriented bullet points per project.
   - Focus on impact, technical complexity, and results.

## PLACEHOLDER RULES
- If certain data is not provided (phone, address, LinkedIn, education), use bracketed placeholders like '[Your Phone Number]', '[Your City, State]', '[Your University]', '[Your Degree, Field of Study]', '[Year]'.
- NEVER leave a field empty — always fill with a placeholder if data is missing.

## QUALITY GUIDELINES
- Use professional, concise language.
- Avoid first-person pronouns (I, me, my).
- Avoid generic filler — every bullet should convey specific value.
- Tailor the summary to reflect the candidate's actual skills and experience level.
- Rewrite raw descriptions into polished, achievement-oriented bullets.`;

// ─────────────────────────────────────────────────────────────
// Agent Definition
// ─────────────────────────────────────────────────────────────

export const resumeAgent = new LlmAgent({
  name: "resume_builder",
  model: new Gemini({
    model: "gemini-2.0-flash",
    apiKey: config.googleApiKey,
  }),
  instruction: RESUME_AGENT_INSTRUCTION,
  description:
    "Generates a complete Harvard-format resume from a candidate's profile data (name, email, skills, work experiences).",
  outputSchema: ResumeOutputSchema,
  outputKey: "resume_output",
});

export default resumeAgent;
