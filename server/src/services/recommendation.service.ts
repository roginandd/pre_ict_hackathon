// @ts-nocheck
// ─────────────────────────────────────────────────────────────
// AI Recommendation Service
// Orchestrates the Job Matchmaker agent to generate ranked
// recommendations based on user skills and available jobs.
// ─────────────────────────────────────────────────────────────
import { InMemorySessionService, Runner } from "@google/adk";
import { z } from "zod/v4";
import { logger } from "../utils/logger.js";
import { matchmakerAgent, RecommendationsOutputSchema } from "../agents/matchmaker.js";
import { filterAgent, JobFiltersOutputSchema } from "../agents/filter.js";
import { authService } from "./auth.service.js";
import type { JobPosting, JobMatch, User } from "../types/index.js";

/**
 * Interface for a job filter category.
 */
export interface JobFilter {
  id: string;
  label: string;
  count: number;
}

/**
 * Gets dynamic job filters by analyzing current postings with AI,
 * tailored to the candidate's skills.
 */
export const getJobFilters = async (
  jobPostings: JobPosting[],
  userSkills: string[] = []
): Promise<JobFilter[]> => {
  if (jobPostings.length === 0) {
    return [];
  }

  // Pre-filter jobs to those relevant to the user's skills
  const relevantJobs = userSkills.length > 0 ? preFilterJobs(userSkills, jobPostings) : jobPostings;

  logger.info(
    `Orchestrating AI filters for ${relevantJobs.length}/${jobPostings.length} jobs (user has ${userSkills.length} skills)`
  );

  try {
    const sessionService = new InMemorySessionService();

    // Create the session explicitly before using it
    const session = await sessionService.createSession({
      appName: "ccs_days_filters",
      userId: "system",
    });

    const runner = new Runner({
      agent: filterAgent,
      appName: "ccs_days_filters",
      sessionService,
    });

    const jobsList = relevantJobs
      .map((j) => `- Title: ${j.title} | Skills: [${j.requiredSkills.join(", ")}]`)
      .join("\n");

    const skillsSection =
      userSkills.length > 0 ? `## CANDIDATE SKILLS: [${userSkills.join(", ")}]\n\n` : "";

    const userMessage = `${skillsSection}Please analyze these jobs and generate category filters relevant to the candidate's profile:\n\n${jobsList}`;

    const run = runner.runAsync({
      userId: "system",
      sessionId: session.id,
      newMessage: {
        role: "user",
        parts: [{ text: userMessage }],
      },
    });

    let stateOutput: any = null;
    for await (const event of run) {
      if (event.actions?.stateDelta?.filters_output) {
        stateOutput = event.actions.stateDelta.filters_output;
      }
    }

    if (!stateOutput) {
      logger.warn("AI filters agent returned no structured output");
      return [];
    }

    const rawParsed = typeof stateOutput === "string" ? JSON.parse(stateOutput) : stateOutput;
    const validated = JobFiltersOutputSchema.parse(rawParsed);

    return validated.filters;
  } catch (error) {
    logger.error("AI filter orchestration failed:", error);
    // Fallback to empty filters or a basic static set if needed
    return [];
  }
};

/**
 * Pre-filters jobs to only those with at least one overlapping skill.
 * Falls back to all jobs if no overlap found (so the AI can still suggest stretch matches).
 */
const preFilterJobs = (userSkills: string[], jobPostings: JobPosting[]): JobPosting[] => {
  const userSkillsLower = new Set(userSkills.map((s) => s.toLowerCase()));

  const withOverlap = jobPostings.filter((job) =>
    job.requiredSkills.some((skill) => userSkillsLower.has(skill.toLowerCase()))
  );

  // If we have matches, return them; otherwise return all so the AI can suggest stretch matches
  return withOverlap.length > 0 ? withOverlap : jobPostings;
};

/**
 * Formats the user message that feeds into the AI agent.
 * Compact format: omits full descriptions to reduce token count and speed up response.
 */
const buildUserMessage = (user: User, jobPostings: JobPosting[], activeFilter?: string): string => {
  const skillsList = user.skills.join(", ");

  const experiencesFormatted = user.experiences
    .map(
      (exp) =>
        `- ${exp.role} at ${exp.company} (${exp.startYear}-${exp.isCurrent ? "Present" : exp.endYear}): ${exp.description.substring(0, 100)}...`
    )
    .join("\n");

  const jobsFormatted = jobPostings
    .map((job) => {
      const salary =
        job.salaryMin && job.salaryMax
          ? `${job.salaryMin}-${job.salaryMax} ${job.salaryCurrency}`
          : "Not specified";
      return `- ID: ${job.id} | ${job.companyName} | ${job.title} | ${job.roleLevel} | ${job.industry} | Location: ${job.location || "N/A"} | Type: ${job.jobType || "N/A"} | Mode: ${job.workMode || "N/A"} | Salary: ${salary} | Skills: [${job.requiredSkills.join(", ")}]`;
    })
    .join("\n");

  let filterInstruction = "";
  if (activeFilter) {
    filterInstruction = `\n## USER PREFERENCE:
The user has specifically selected the "${activeFilter}" filter. 
Prioritize jobs that align with this category in your recommendations. 
If a job is NOT in this category but is an exceptional match for the candidate's skills, you may still include it but MUST explain why it's relevant to their current focus.\n`;
  }

  return `## CANDIDATE SKILLS: [${skillsList}]

## CANDIDATE EXPERIENCE:
${experiencesFormatted || "No formal work experience listed."}
${filterInstruction}
## JOBS (${jobPostings.length})
${jobsFormatted}

Analyze each job against the candidate's skills, professional experience, and current preference. Return ranked recommendations.`;
};

/**
 * Gets AI-powered job recommendations for a user.
 */
export const getRecommendations = async (
  userId: string,
  userSkills: string[],
  jobPostings: JobPosting[],
  activeFilter?: string
): Promise<JobMatch[]> => {
  if (userSkills.length === 0) {
    logger.warn(`User ${userId} has no skills — returning empty recommendations`);
    return [];
  }

  const user = await authService.getUserById(userId);
  if (!user) return [];

  if (jobPostings.length === 0) {
    logger.warn("No job postings available for recommendations");
    return [];
  }

  // Pre-filter to reduce token count
  const filteredJobs = preFilterJobs(userSkills, jobPostings);

  logger.info(
    `Generating AI recommendations for user ${userId} (${userSkills.length} skills, ${filteredJobs.length}/${jobPostings.length} jobs after pre-filter)`
  );

  try {
    const sessionService = new InMemorySessionService();

    const session = await sessionService.createSession({
      appName: "ccs_days_matchmaker",
      userId,
    });

    const runner = new Runner({
      agent: matchmakerAgent,
      appName: "ccs_days_matchmaker",
      sessionService,
    });

    const userMessage = buildUserMessage(user, filteredJobs, activeFilter);

    let responseText = "";
    let stateOutput: unknown = null;

    const run = runner.runAsync({
      userId,
      sessionId: session.id,
      newMessage: {
        role: "user",
        parts: [{ text: userMessage }],
      },
    });

    for await (const event of run) {
      // ONLY process model/agent responses
      if (event.author === "user") continue;

      // Check for structured output in stateDelta (from outputKey)
      if (event.actions?.stateDelta?.recommendations_output) {
        stateOutput = event.actions.stateDelta.recommendations_output;
      }

      // Collect text parts from model/agent response as fallback
      if (event.content?.parts) {
        for (const part of event.content.parts) {
          if (part.text) {
            responseText += part.text;
          }
        }
      }
    }

    // Determine final output
    let rawParsed: unknown;

    if (stateOutput) {
      rawParsed = typeof stateOutput === "string" ? JSON.parse(stateOutput) : stateOutput;
    } else if (responseText) {
      let cleanJson = responseText.trim();
      if (cleanJson.startsWith("```")) {
        cleanJson = cleanJson.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?\s*```$/, "");
      }
      rawParsed = JSON.parse(cleanJson);
    } else {
      logger.warn(`AI returned no usable response for user ${userId}`);
      return [];
    }

    // Normalize and validate
    if (Array.isArray(rawParsed)) {
      rawParsed = { recommendations: rawParsed };
    }

    const validated = RecommendationsOutputSchema.parse(rawParsed);

    logger.success(
      `AI generated ${validated.recommendations.length} recommendations for user ${userId}`
    );

    return validated.recommendations;
  } catch (error) {
    if (error instanceof z.ZodError) {
      logger.error("AI response failed Zod schema validation:", error.issues);
      throw new Error("AI response schema validation failed");
    }

    logger.error("AI recommendation generation failed:", error);
    throw error;
  }
};

export const recommendationService = {
  getRecommendations,
  getJobFilters,
};
