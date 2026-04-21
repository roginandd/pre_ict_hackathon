import { z } from "zod";
import { adkRuntime } from "../app/config/adk.js";
import { BadRequestError } from "../shared/errors/bad-request.error.js";
import { UsersRepository } from "../features/users/users.repository.js";
import { jobService } from "./job.service.js";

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

const roadmapItemSchema = z.object({
  label: z.string().trim().min(1),
  meta: z.string().trim().optional(),
  state: z.string().trim().min(1)
});

const roadmapStageDataSchema = z.object({
  ctaLabel: z.string().trim().optional(),
  description: z.string().trim().optional(),
  id: z.string().trim().min(1),
  items: z.array(roadmapItemSchema).min(1),
  side: z.string().trim().min(1),
  status: z.string().trim().min(1),
  title: z.string().trim().min(1),
});

const roadmapVariantSchema = z.object({
  completionLabel: z.string().trim().min(1),
  currentRole: z.string().trim().min(1),
  insight: z.string().trim().min(1),
  progressLabel: z.string().trim().min(1),
  stages: z.array(roadmapStageDataSchema).min(2),
  targetRole: z.string().trim().min(1)
});

export const jobOpportunityAssessmentSchema = z.object({
  jobId: z.string().trim().min(1),
  qualified: z.boolean(),
  matchScore: z.number().min(0).max(100),
  recommendation: z.enum(["apply_now", "apply_with_minor_improvements", "follow_roadmap_first"]),
  summary: z.string().trim().min(1),
  strengths: z.array(z.string().trim().min(1)).default([]),
  gaps: z.array(z.string().trim().min(1)).default([]),
  matchedSkills: jobDetailSkillGroupsSchema,
  missingSkills: jobDetailSkillGroupsSchema,
  roadmap: roadmapVariantSchema
});

export type JobOpportunity = z.infer<typeof jobOpportunitySchema>;
export type JobOpportunityAssessment = z.infer<typeof jobOpportunityAssessmentSchema>;
export type AssessOpportunityRequest = z.infer<typeof assessOpportunityRequestSchema>;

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
  const result = await adkRuntime.runWithTemporaryAgent<JobOpportunityAssessment>({
    agentName: "job-opportunity-assessor",
    userId,
    systemInstruction:
      "You are a strict career assessment assistant. Use only the applicant profile and job opportunity provided. Do not invent experience, skills, certifications, or qualifications. Return valid JSON only.",
    prompt: `Assess whether this applicant is qualified for the job opportunity.

Rules:
- Base the decision only on the provided data.
- Score from 0 to 100.
- qualified should be true only when the candidate is reasonably ready to apply now.
- recommendation meanings:
  - apply_now: strong fit
  - apply_with_minor_improvements: close fit, small gaps
  - follow_roadmap_first: not yet ready
- Always return roadmap with this shape:
  {
    completionLabel,
    currentRole,
    insight,
    progressLabel,
    targetRole,
    stages: [
      {
        id,
        title,
        side,
        status,
        description?,
        ctaLabel?,
        items: [{ label, meta?, state }]
      }
    ]
  }
- Include at least 2 stages:
  - one stage for the qualified path (how to become 100% fit)
  - one stage for the not-qualified path (how to close the main gaps)
- Keep roadmap actionable and specific to this job.
- progressLabel should match matchScore (for example "78% match").

Applicant Profile:
${JSON.stringify(applicantProfile, null, 2)}

Job Opportunity:
${JSON.stringify(opportunity, null, 2)}`,
    responseSchema: {
      type: "object",
      properties: {
        jobId: { type: "string" },
        qualified: { type: "boolean" },
        matchScore: { type: "number" },
        recommendation: {
          type: "string",
          enum: ["apply_now", "apply_with_minor_improvements", "follow_roadmap_first"]
        },
        summary: { type: "string" },
        strengths: { type: "array", items: { type: "string" } },
        gaps: { type: "array", items: { type: "string" } },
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
        roadmap: {
          type: "object",
          properties: {
            completionLabel: { type: "string" },
            currentRole: { type: "string" },
            insight: { type: "string" },
            progressLabel: { type: "string" },
            targetRole: { type: "string" },
            stages: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  ctaLabel: { type: "string" },
                  description: { type: "string" },
                  id: { type: "string" },
                  items: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        label: { type: "string" },
                        meta: { type: "string" },
                        state: { type: "string" }
                      },
                      required: ["label", "state"]
                    }
                  },
                  side: { type: "string" },
                  status: { type: "string" },
                  title: { type: "string" }
                },
                required: ["id", "items", "side", "status", "title"]
              }
            }
          },
          required: ["completionLabel", "currentRole", "insight", "progressLabel", "stages", "targetRole"]
        }
      },
      required: [
        "jobId",
        "qualified",
        "matchScore",
        "recommendation",
        "summary",
        "strengths",
        "gaps",
        "matchedSkills",
        "missingSkills",
        "roadmap"
      ]
    }
  });

  return jobOpportunityAssessmentSchema.parse({
    ...result,
    jobId: request.jobId
  });
};
