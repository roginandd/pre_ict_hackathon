import { z } from "zod";
import { adkRuntime } from "../app/config/adk.js";
import { BadRequestError } from "../shared/errors/bad-request.error.js";
import { UsersRepository } from "../features/users/users.repository.js";
import { jobService } from "./job.service.js";
import { mvpMatchingService } from "./mvp-matching.service.js";

const usersRepository = new UsersRepository();

export const jobDetailSkillGroupsSchema = z.object({
  certifications: z.array(z.string().trim().min(1)).default([]),
  soft: z.array(z.string().trim().min(1)).default([]),
  technical: z.array(z.string().trim().min(1)).default([])
});

export const assessOpportunityRequestSchema = z.object({
  jobId: z.string().trim().min(1),
  tone: z.string().trim().min(1).optional()
});

export const jobOpportunitySchema = z.object({
  company: z.string().trim().min(1),
  experience: z.string().trim().min(1),
  location: z.string().trim().min(1),
  overview: z.string().trim().min(1),
  qualifications: z.array(z.string().trim().min(1)).default([]),
  requiredSkills: jobDetailSkillGroupsSchema,
  responsibilities: z.array(z.string().trim().min(1)).optional(),
  schedule: z.string().trim().min(1),
  title: z.string().trim().min(1),
  tone: z.string().trim().min(1)
});

const weeklyChecklistItemSchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1),
  notes: z.string().trim().optional(),
  resourceProvider: z.string().trim().min(1),
  resourceTitle: z.string().trim().min(1),
  resourceTopic: z.string().trim().min(1),
  resourceType: z.string().trim().min(1),
  resourceUrl: z.string().trim().url()
});

const weeklyRoadmapWeekSchema = z.object({
  checklistItems: z.array(weeklyChecklistItemSchema).min(1),
  estimatedHours: z.number().int().min(1).max(60),
  objective: z.string().trim().min(1),
  title: z.string().trim().min(1),
  weekNumber: z.number().int().min(1).max(52)
});

const aiChecklistItemSchema = z.object({
  label: z.string().trim().min(1),
  notes: z.string().trim().optional(),
  resourceTopic: z.string().trim().min(1)
});

const aiRoadmapWeekSchema = z.object({
  checklistItems: z.array(aiChecklistItemSchema).min(1),
  estimatedHours: z.number().int().min(1).max(60),
  objective: z.string().trim().min(1),
  title: z.string().trim().min(1),
  weekNumber: z.number().int().min(1).max(52)
});

const aiJobOpportunityAssessmentSchema = z.object({
  estimatedDurationWeeks: z.number().int().min(1).max(52),
  gaps: z.array(z.string().trim().min(1)).default([]),
  matchScore: z.number().min(0).max(100),
  matchedSkills: jobDetailSkillGroupsSchema,
  missingSkills: jobDetailSkillGroupsSchema,
  strengths: z.array(z.string().trim().min(1)).default([]),
  summary: z.string().trim().min(1),
  weeks: z.array(aiRoadmapWeekSchema).min(1)
});

export const jobOpportunityAssessmentSchema = z.object({
  companyName: z.string().trim().min(1),
  estimatedDurationWeeks: z.number().int().min(1).max(52),
  gaps: z.array(z.string().trim().min(1)).default([]),
  jobId: z.string().trim().min(1),
  jobTitle: z.string().trim().min(1),
  matchScore: z.number().min(0).max(100),
  matchedSkills: jobDetailSkillGroupsSchema,
  missingSkills: jobDetailSkillGroupsSchema,
  strengths: z.array(z.string().trim().min(1)).default([]),
  summary: z.string().trim().min(1),
  weeks: z.array(weeklyRoadmapWeekSchema).min(1)
});

export type JobOpportunity = z.infer<typeof jobOpportunitySchema>;
export type JobOpportunityAssessment = z.infer<typeof jobOpportunityAssessmentSchema>;
export type AssessOpportunityRequest = z.infer<typeof assessOpportunityRequestSchema>;

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const buildChecklistWithResources = async (
  weeks: z.infer<typeof aiRoadmapWeekSchema>[]
): Promise<z.infer<typeof weeklyRoadmapWeekSchema>[]> => {
  return Promise.all(
    weeks.map(async (week) => {
      const resourceTopics = week.checklistItems.map((item) => item.resourceTopic);
      const recommendations = await mvpMatchingService.getLearningRecommendations(resourceTopics, []);
      const recommendationMap = new Map(
        recommendations.map((recommendation) => [recommendation.skillOrCertification.toLowerCase(), recommendation])
      );

      return {
        ...week,
        checklistItems: week.checklistItems.map((item, index) => {
          const recommendation = recommendationMap.get(item.resourceTopic.toLowerCase());
          return {
            id: `week-${week.weekNumber}-${index + 1}-${slugify(item.label)}`,
            label: item.label,
            notes: item.notes,
            resourceProvider: recommendation?.provider ?? "Curated Resource",
            resourceTitle: recommendation?.title ?? `Learn ${item.resourceTopic}`,
            resourceTopic: item.resourceTopic,
            resourceType: recommendation?.type ?? "skill",
            resourceUrl:
              recommendation?.url ??
              `https://www.google.com/search?q=${encodeURIComponent(`learn ${item.resourceTopic}`)}`
          };
        })
      };
    })
  );
};

const deriveExperienceHint = (roleLevel?: string): string => {
  if (!roleLevel) {
    return "Experience level aligned with job requirements";
  }

  const normalized = roleLevel.toLowerCase();
  if (normalized === "intern") {
    return "Internship-level experience or equivalent academic projects";
  }

  if (normalized === "junior") {
    return "0-2 years of relevant practical experience";
  }

  if (normalized === "mid") {
    return "2-5 years of relevant practical experience";
  }

  if (normalized === "senior") {
    return "5+ years of relevant practical experience and ownership";
  }

  return "Experience level aligned with job requirements";
};

const normalizeJobOpportunity = (
  tone: string | undefined,
  job: {
    companyName: string;
    title: string;
    roleLevel: string;
    location?: string;
    description: string;
    requirements?: string[];
    requiredSkills: string[];
    responsibilities?: string[];
    jobType?: string;
    workMode?: string;
  }
): JobOpportunity => {
  const schedule = [job.jobType, job.workMode].filter(Boolean).join(" • ") || "Not specified";

  return {
    company: job.companyName,
    experience: deriveExperienceHint(job.roleLevel),
    location: job.location || "Not specified",
    overview: job.description,
    qualifications: job.requirements || [],
    requiredSkills: {
      technical: job.requiredSkills || [],
      soft: [],
      certifications: []
    },
    responsibilities: job.responsibilities || [],
    schedule,
    title: job.title,
    tone: tone || "Professional and growth-oriented"
  };
};

export const buildJobOpportunityFromJobId = async (
  request: AssessOpportunityRequest
): Promise<JobOpportunity> => {
  const job = await jobService.getJobPostingById(request.jobId);
  if (!job) {
    throw new BadRequestError("Job posting not found");
  }

  return normalizeJobOpportunity(request.tone, {
    companyName: job.companyName,
    title: job.title,
    roleLevel: job.roleLevel,
    location: job.location,
    description: job.description,
    requirements: job.requirements,
    requiredSkills: job.requiredSkills,
    responsibilities: job.responsibilities,
    jobType: job.jobType,
    workMode: job.workMode
  });
};

export const assessJobOpportunityForUser = async (
  userId: string,
  request: AssessOpportunityRequest
): Promise<JobOpportunityAssessment> => {
  const user = await usersRepository.findById(userId);
  if (!user?.applicantProfile) {
    throw new BadRequestError("Applicant profile is required before assessing a job opportunity");
  }

  const opportunity = await buildJobOpportunityFromJobId(request);
  const applicantProfile = user.applicantProfile;
  const result = await adkRuntime.runWithTemporaryAgent<z.infer<typeof aiJobOpportunityAssessmentSchema>>({
    agentName: "job-opportunity-assessor",
    userId,
    systemInstruction:
      "You are a career roadmap assistant. Use only the applicant profile and job opportunity provided. Do not invent experience, skills, certifications, or qualifications. Return valid JSON only.",
    prompt: `Create a weekly learning roadmap that helps this applicant become a stronger fit for the target job opportunity.

Rules:
- Base the decision only on the provided data.
- Score from 0 to 100 based on current readiness, but keep the roadmap focused on growth.
- Return a dynamic weekly plan, usually 3 to 8 weeks depending on the size of the gaps.
- Every week must contain:
  - a short title
  - one objective
  - estimatedHours as an integer
  - checklistItems with actionable tasks
- Every checklist item must include:
  - label
  - resourceTopic
  - notes (optional)
- resourceTopic must be a concrete skill, tool, concept, or certification that can be used to fetch learning materials.
- Keep the plan practical for a junior or early-career applicant:
  - count projects, portfolio work, and foundational practice as valid preparation
  - do not make the roadmap punitive or vague
- strengths and gaps should stay concise and job-specific.
- matchedSkills and missingSkills must be grouped under certifications, soft, and technical.
- Return JSON only.

Applicant Profile:
${JSON.stringify(applicantProfile, null, 2)}

Job Opportunity:
${JSON.stringify(opportunity, null, 2)}`,
    responseSchema: {
      type: "object",
      properties: {
        estimatedDurationWeeks: { type: "number" },
        gaps: { type: "array", items: { type: "string" } },
        matchScore: { type: "number" },
        matchedSkills: {
          type: "object",
          properties: {
            certifications: { type: "array", items: { type: "string" } },
            soft: { type: "array", items: { type: "string" } },
            technical: { type: "array", items: { type: "string" } }
          },
          required: ["certifications", "soft", "technical"]
        },
        missingSkills: {
          type: "object",
          properties: {
            certifications: { type: "array", items: { type: "string" } },
            soft: { type: "array", items: { type: "string" } },
            technical: { type: "array", items: { type: "string" } }
          },
          required: ["certifications", "soft", "technical"]
        },
        strengths: { type: "array", items: { type: "string" } },
        summary: { type: "string" },
        weeks: {
          type: "array",
          items: {
            type: "object",
            properties: {
              checklistItems: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    label: { type: "string" },
                    notes: { type: "string" },
                    resourceTopic: { type: "string" }
                  },
                  required: ["label", "resourceTopic"]
                }
              },
              estimatedHours: { type: "number" },
              objective: { type: "string" },
              title: { type: "string" },
              weekNumber: { type: "number" }
            },
            required: ["checklistItems", "estimatedHours", "objective", "title", "weekNumber"]
          }
        }
      },
      required: [
        "estimatedDurationWeeks",
        "gaps",
        "matchScore",
        "matchedSkills",
        "missingSkills",
        "strengths",
        "summary",
        "weeks"
      ]
    }
  });

  const parsed = aiJobOpportunityAssessmentSchema.parse(result);
  const weeks = await buildChecklistWithResources(parsed.weeks);

  return jobOpportunityAssessmentSchema.parse({
    companyName: opportunity.company,
    estimatedDurationWeeks: parsed.estimatedDurationWeeks || weeks.length,
    gaps: parsed.gaps,
    jobId: request.jobId,
    jobTitle: opportunity.title,
    matchScore: parsed.matchScore,
    matchedSkills: parsed.matchedSkills,
    missingSkills: parsed.missingSkills,
    strengths: parsed.strengths,
    summary: parsed.summary,
    weeks
  });
};
