// @ts-nocheck
// ─────────────────────────────────────────────────────────────
// Application Service
// CRUD operations for JobApplication documents in Firestore.
// Handles applying, withdrawing, status updates, lookups,
// dynamic resume generation, and automatic AI evaluation.
// ─────────────────────────────────────────────────────────────
import { db } from "../config/firebase.js";
import { logger } from "../utils/logger.js";
import { ApiError } from "../utils/ApiError.js";
import { adkRuntime } from "../app/config/adk.js";
import {
  applicationEvaluatorAgent,
  ApplicationEvaluationOutputSchema,
  APPLICATION_EVALUATOR_INSTRUCTION,
} from "../agents/application-evaluator.js";
import { resumeService } from "./resume.service.js";
import { authService } from "./auth.service.js";
import type {
  JobApplication,
  JobApplicationWithJob,
  ApplicationStatus,
  AgentEvaluation,
  User,
} from "../types/index.js";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Robust project root: always resolves to <project>/server/
const PROJECT_ROOT = path.resolve(__dirname, "..", "..");

const APPLICATIONS_COLLECTION = "jobApplications";
const JOBS_COLLECTION = "jobPostings";

// Score thresholds for automatic application disposition
const AUTO_ACCEPT_THRESHOLD = 70;
const AUTO_REVIEW_THRESHOLD = 50;

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

/** Convert a Firestore document to a typed JobApplication. */
const docToApplication = (doc: FirebaseFirestore.DocumentSnapshot): JobApplication => {
  const data = doc.data()!;
  return {
    id: doc.id,
    userId: data.userId,
    jobPostingId: data.jobPostingId,
    status: data.status as ApplicationStatus,
    coverNote: data.coverNote || undefined,
    resumeSource: data.resumeSource || undefined,
    resumeUrl: data.resumeUrl || undefined,
    agentEvaluation: data.agentEvaluation || undefined,
    appliedAt: data.appliedAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date(),
  };
};

// ─────────────────────────────────────────────────────────────
// Core Operations
// ─────────────────────────────────────────────────────────────

/**
 * Apply to a job posting. Creates a new application with status "Pending".
 * Validates: job exists, user hasn't already applied.
 */
export const applyToJob = async (
  userId: string,
  jobPostingId: string,
  coverNote?: string,
  resumeSource?: "profile" | "uploaded",
  resumeUrl?: string,
  agentEvaluation?: AgentEvaluation
): Promise<JobApplication> => {
  // Verify the job posting exists
  const jobDoc = await db.collection(JOBS_COLLECTION).doc(jobPostingId).get();
  if (!jobDoc.exists) {
    throw ApiError.notFound("Job posting not found");
  }

  // Check for duplicate application
  const existing = await db
    .collection(APPLICATIONS_COLLECTION)
    .where("userId", "==", userId)
    .where("jobPostingId", "==", jobPostingId)
    .limit(1)
    .get();

  if (!existing.empty) {
    throw new ApiError(409, "You have already applied to this job");
  }

  const now = new Date();
  const applicationData = {
    userId,
    jobPostingId,
    status: "Pending" as ApplicationStatus,
    coverNote: coverNote || null,
    resumeSource: resumeSource || null,
    resumeUrl: resumeUrl || null,
    agentEvaluation: agentEvaluation || null,
    appliedAt: now,
    updatedAt: now,
  };

  const docRef = await db.collection(APPLICATIONS_COLLECTION).add(applicationData);

  logger.success(`User ${userId} applied to job ${jobPostingId}`);

  return {
    id: docRef.id,
    ...applicationData,
    coverNote: coverNote || undefined,
    resumeSource: resumeSource || undefined,
    resumeUrl: resumeUrl || undefined,
    agentEvaluation: agentEvaluation || undefined,
    appliedAt: now,
    updatedAt: now,
  };
};

/**
 * Get all applications for a specific user, with basic job info joined.
 * Sorted by appliedAt descending (newest first).
 */
export const getApplicationsByUser = async (userId: string): Promise<JobApplicationWithJob[]> => {
  const snapshot = await db.collection(APPLICATIONS_COLLECTION).where("userId", "==", userId).get();

  if (snapshot.empty) return [];

  // Fetch all referenced job postings in parallel
  const applications = snapshot.docs.map(docToApplication);
  const jobIds = [...new Set(applications.map((a) => a.jobPostingId))];

  const jobDocs = await Promise.all(
    jobIds.map((id) => db.collection(JOBS_COLLECTION).doc(id).get())
  );

  const jobMap = new Map<string, FirebaseFirestore.DocumentData>();
  for (const doc of jobDocs) {
    if (doc.exists) {
      jobMap.set(doc.id, doc.data()!);
    }
  }

  // Sort by appliedAt descending (newest first) in memory to avoid requiring a composite index
  applications.sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime());

  return applications.map((app) => {
    const jobData = jobMap.get(app.jobPostingId);
    return {
      ...app,
      job: {
        title: jobData?.title || "Unknown Position",
        companyName: jobData?.companyName || "Unknown Company",
        roleLevel: jobData?.roleLevel || "Junior",
        industry: jobData?.industry || "Unknown",
        location: jobData?.location || undefined,
        jobType: jobData?.jobType || undefined,
        workMode: jobData?.workMode || undefined,
      },
    };
  });
};

/**
 * Get a single application by ID. Returns null if not found.
 */
export const getApplicationById = async (applicationId: string): Promise<JobApplication | null> => {
  const doc = await db.collection(APPLICATIONS_COLLECTION).doc(applicationId).get();
  if (!doc.exists) return null;
  return docToApplication(doc);
};

/**
 * Withdraw an application. Only allowed if status is "Pending" or "Under Review".
 */
export const withdrawApplication = async (
  userId: string,
  applicationId: string
): Promise<JobApplication> => {
  const doc = await db.collection(APPLICATIONS_COLLECTION).doc(applicationId).get();

  if (!doc.exists) {
    throw ApiError.notFound("Application not found");
  }

  const application = docToApplication(doc);

  // Verify ownership
  if (application.userId !== userId) {
    throw ApiError.forbidden("You can only withdraw your own applications");
  }

  // Verify status allows withdrawal
  if (application.status !== "Pending" && application.status !== "Under Review") {
    throw ApiError.badRequest(
      `Cannot withdraw an application with status "${application.status}". Only "Pending" or "Under Review" applications can be withdrawn.`
    );
  }

  const now = new Date();
  await db.collection(APPLICATIONS_COLLECTION).doc(applicationId).update({
    status: "Withdrawn",
    updatedAt: now,
  });

  logger.info(`User ${userId} withdrew application ${applicationId}`);

  return {
    ...application,
    status: "Withdrawn",
    updatedAt: now,
  };
};

/**
 * Update application status (admin/system use).
 */
export const updateApplicationStatus = async (
  applicationId: string,
  status: ApplicationStatus
): Promise<JobApplication> => {
  const doc = await db.collection(APPLICATIONS_COLLECTION).doc(applicationId).get();

  if (!doc.exists) {
    throw ApiError.notFound("Application not found");
  }

  const now = new Date();
  await db.collection(APPLICATIONS_COLLECTION).doc(applicationId).update({
    status,
    updatedAt: now,
  });

  const application = docToApplication(doc);
  logger.info(`Application ${applicationId} status updated to "${status}"`);

  return {
    ...application,
    status,
    updatedAt: now,
  };
};

/**
 * Check if a user has already applied to a specific job.
 */
export const hasUserApplied = async (userId: string, jobPostingId: string): Promise<boolean> => {
  const snapshot = await db
    .collection(APPLICATIONS_COLLECTION)
    .where("userId", "==", userId)
    .where("jobPostingId", "==", jobPostingId)
    .limit(1)
    .get();

  return !snapshot.empty;
};

/**
 * Get all applications for a specific job posting.
 */
export const getApplicationsForJob = async (jobPostingId: string): Promise<JobApplication[]> => {
  const snapshot = await db
    .collection(APPLICATIONS_COLLECTION)
    .where("jobPostingId", "==", jobPostingId)
    .orderBy("appliedAt", "desc")
    .get();

  return snapshot.docs.map(docToApplication);
};

/**
 * Evaluates a resume against a job posting using the application evaluator agent.
 * Returns the evaluation result without creating an application.
 */
export const evaluateApplication = async (
  userId: string,
  jobPostingId: string,
  resumeSource: "profile" | "uploaded",
  resumeUrl?: string
): Promise<AgentEvaluation> => {
  // Get the target job
  const jobDoc = await db.collection(JOBS_COLLECTION).doc(jobPostingId).get();
  if (!jobDoc.exists) {
    throw ApiError.notFound("Job posting not found");
  }
  const targetJob = jobDoc.data()!;

  // Get resume text
  let resumeText = "";
  let candidateProfileText: string | undefined;
  if (resumeSource === "profile") {
    // Base profile evaluation on the same applicant profile data surfaced by /me
    const user = await authService.getUserById(userId);
    if (!user) {
      throw ApiError.notFound("User not found");
    }
    const applicantProfile = (user as User & { applicantProfile?: unknown }).applicantProfile;
    if (applicantProfile) {
      candidateProfileText = JSON.stringify(applicantProfile, null, 2);
    }
    resumeText = buildDynamicResumeText(user, targetJob);
  } else if (resumeSource === "uploaded" && resumeUrl) {
    // Extract text from uploaded PDF
    resumeText = await readUploadedResumeAsText(resumeUrl);
  } else {
    throw ApiError.badRequest("Invalid resume source");
  }

  return runEvaluation(userId, jobPostingId, targetJob, resumeText, candidateProfileText);
};

// ─────────────────────────────────────────────────────────────
// Helpers — File Resolution
// ─────────────────────────────────────────────────────────────

/**
 * Resolves an uploaded resume URL to its local filesystem path
 * and extracts text from the PDF.
 * Handles both full URLs (http://...) and relative paths.
 */
const readUploadedResumeAsText = async (resumeUrl: string): Promise<string> => {
  try {
    // Extract just the filename from the URL
    // URL may be: http://localhost:3000/uploads/resumes/123-456.pdf
    //         or: /uploads/resumes/123-456.pdf
    //         or: just 123-456.pdf
    let filename: string;
    try {
      const parsedUrl = new URL(resumeUrl);
      filename = parsedUrl.pathname.split("/").pop()!;
    } catch {
      // Not a valid full URL — try extracting filename directly
      filename = resumeUrl.split("/").pop()!;
    }

    if (!filename) {
      throw new Error("Could not extract filename from resume URL");
    }

    const filePath = path.join(PROJECT_ROOT, "uploads", "resumes", filename);
    logger.info(`Reading uploaded resume from: ${filePath}`);

    // Check file exists
    try {
      await fs.access(filePath);
    } catch {
      throw new Error(`Resume file not found at: ${filePath}`);
    }

    const pdfBuffer = await fs.readFile(filePath);
    const text = await resumeService.extractTextFromPdf(pdfBuffer);

    if (!text || text.trim().length === 0) {
      throw new Error("PDF file contained no extractable text");
    }

    return text;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error reading resume file";
    logger.error(`Failed to read uploaded resume: ${message}`);
    throw ApiError.badRequest(`Failed to read uploaded resume file: ${message}`);
  }
};

// ─────────────────────────────────────────────────────────────
// Dynamic Resume Text (job-tailored, not stored)
// ─────────────────────────────────────────────────────────────

/**
 * Builds a plain-text resume from the user's profile data (skills,
 * experiences, education, projects) tailored to a specific job.
 * This is generated on-the-fly and NOT stored in user data.
 */
const buildDynamicResumeText = (user: User, targetJob: FirebaseFirestore.DocumentData): string => {
  const applicantProfile = (user as User & {
    applicantProfile?: {
      basicInfo?: { fullName?: string; email?: string; links?: { github?: string; linkedin?: string } }
      skills?: { technical?: Array<{ name?: string }>; soft?: Array<{ name?: string }> }
      workExperience?: Array<{
        jobTitle?: string
        companyName?: string
        startDate?: string
        endDate?: string
        responsibilities?: string[]
        toolsAndTechnologiesUsed?: string[]
      }>
      education?: Array<{ degree?: string; schoolName?: string; yearGraduated?: string }>
      projects?: Array<{
        projectTitle?: string
        description?: string
        technologiesUsed?: string[]
        link?: string
      }>
    }
  }).applicantProfile
  const jobSkills = new Set((targetJob.requiredSkills || []).map((s: string) => s.toLowerCase()));
  const profileTechnicalSkills = applicantProfile?.skills?.technical?.map((skill) => skill.name).filter(Boolean) as string[] | undefined
  const profileSoftSkills = applicantProfile?.skills?.soft?.map((skill) => skill.name).filter(Boolean) as string[] | undefined
  const normalizedSkills = user.skills.length > 0 ? user.skills : [...(profileTechnicalSkills ?? []), ...(profileSoftSkills ?? [])]
  const normalizedExperiences =
    user.experiences.length > 0
      ? user.experiences.map((experience) => ({
          role: experience.role,
          company: experience.company,
          period: experience.isCurrent
            ? `${experience.startMonth} ${experience.startYear} — Present`
            : `${experience.startMonth} ${experience.startYear} — ${experience.endMonth || ""} ${experience.endYear || ""}`.trim(),
          description: experience.description,
          skillsUsed: experience.skillsUsed,
        }))
      : (applicantProfile?.workExperience ?? []).map((experience) => ({
          role: experience.jobTitle || "Experience",
          company: experience.companyName || "Company",
          period: `${experience.startDate || "Unknown"} — ${experience.endDate || "Present"}`,
          description: (experience.responsibilities ?? []).join(" "),
          skillsUsed: experience.toolsAndTechnologiesUsed ?? [],
        }))
  const normalizedEducation =
    user.education.length > 0
      ? user.education.map((education) => `${education.institution} — ${education.address} (${education.schoolYear})`)
      : (applicantProfile?.education ?? []).map(
          (education) => `${education.schoolName || "School"} — ${education.degree || "Education"} (${education.yearGraduated || "In progress"})`,
        )
  const normalizedProjects =
    user.projects.length > 0
      ? user.projects.map((project) => ({
          name: project.name,
          description: project.description,
          techStack: project.techStack,
          link: project.link,
          highlights: [],
        }))
      : (applicantProfile?.projects ?? []).map((project) => ({
          name: project.projectTitle || "Project",
          description: project.description || "",
          techStack: project.technologiesUsed ?? [],
          link: project.link,
          highlights: [],
        }))

  // Highlight relevant skills first
  const relevantSkills = normalizedSkills.filter((s) => jobSkills.has(s.toLowerCase()));
  const otherSkills = normalizedSkills.filter((s) => !jobSkills.has(s.toLowerCase()));
  const orderedSkills = [...relevantSkills, ...otherSkills];

  const displayName = applicantProfile?.basicInfo?.fullName || user.name
  const displayEmail = applicantProfile?.basicInfo?.email || user.email

  let text = `**Name:** ${displayName}\n**Email:** ${displayEmail}\n\n`;

  text += `### Professional Summary\n`;
  text += `Results-driven professional with expertise in ${
    relevantSkills.length > 0
      ? relevantSkills.slice(0, 5).join(", ")
      : orderedSkills.length > 0
        ? orderedSkills.slice(0, 5).join(", ")
        : "foundational backend development and project delivery"
  }. `;
  text += `Seeking the ${targetJob.title} role at ${targetJob.companyName} `;
  text += `to leverage ${normalizedExperiences.length > 0 ? `${normalizedExperiences.length} role(s) of professional experience` : "technical skills and project work"} `;
  text += `in ${targetJob.industry || "the tech industry"}.\n\n`;

  if (normalizedExperiences.length > 0) {
    text += `### Work Experience\n`;
    for (const exp of normalizedExperiences) {
      text += `**${exp.role}** at ${exp.company} (${exp.period})\n`;
      text += `  ${exp.description}\n`;
      if (exp.skillsUsed.length > 0) {
        text += `  Skills: [${exp.skillsUsed.join(", ")}]\n`;
      }
      text += "\n";
    }
  }

  text += `### Skills\n[${orderedSkills.join(", ")}]\n\n`;

  if (normalizedEducation.length > 0) {
    text += `### Education\n`;
    for (const edu of normalizedEducation) {
      text += `${edu}\n`;
    }
    text += "\n";
  }

  if (normalizedProjects.length > 0) {
    text += `### Projects\n`;
    for (const proj of normalizedProjects) {
      text += `**${proj.name}** — ${proj.description}\n`;
      text += `  Tech: [${proj.techStack.join(", ")}]\n`;
      if (proj.link) text += `  Link: ${proj.link}\n`;
      if (proj.highlights && proj.highlights.length > 0) {
        for (const h of proj.highlights) {
          text += `  • ${h}\n`;
        }
      }
      text += "\n";
    }
  }

  if (user.socialLinks || applicantProfile?.basicInfo?.links) {
    const links = [];
    if (user.socialLinks?.github || applicantProfile?.basicInfo?.links?.github) {
      links.push(`GitHub: ${user.socialLinks?.github || applicantProfile?.basicInfo?.links?.github}`);
    }
    if (user.socialLinks?.linkedin || applicantProfile?.basicInfo?.links?.linkedin) {
      links.push(`LinkedIn: ${user.socialLinks?.linkedin || applicantProfile?.basicInfo?.links?.linkedin}`);
    }
    if (links.length > 0) {
      text += `### Links\n${links.join("\n")}\n`;
    }
  }

  return text;
};

// ─────────────────────────────────────────────────────────────
// Apply & Auto-Evaluate (single API call pipeline)
// ─────────────────────────────────────────────────────────────

/**
 * Full apply pipeline in one call:
 * 1. Reads resume (profile → dynamic generation, uploaded → PDF extraction)
 * 2. Runs AI evaluation against the job
 * 3. Auto-sets status based on score:
 *    - ≥ 70 → "Accepted"
 *    - 50-69 → "Under Review"
 *    - < 50 → "Rejected"
 * 4. Creates the application with evaluation + status
 *
 * Returns both the application and the evaluation.
 */
export const applyAndEvaluate = async (
  userId: string,
  jobPostingId: string,
  coverNote?: string,
  resumeSource: "profile" | "uploaded" = "profile",
  resumeUrl?: string
): Promise<{ application: JobApplication; evaluation: AgentEvaluation }> => {
  // 1. Verify the job posting exists
  const jobDoc = await db.collection(JOBS_COLLECTION).doc(jobPostingId).get();
  if (!jobDoc.exists) {
    throw ApiError.notFound("Job posting not found");
  }
  const targetJob = jobDoc.data()!;

  // 2. Check for duplicate application
  const existing = await db
    .collection(APPLICATIONS_COLLECTION)
    .where("userId", "==", userId)
    .where("jobPostingId", "==", jobPostingId)
    .limit(1)
    .get();

  if (!existing.empty) {
    throw new ApiError(409, "You have already applied to this job");
  }

  // 3. Get resume text
  let resumeText = "";
  let candidateProfileText: string | undefined;
  if (resumeSource === "uploaded" && resumeUrl) {
    // Use the uploaded PDF
    resumeText = await readUploadedResumeAsText(resumeUrl);
  } else {
    // Base profile evaluation on the same applicant profile data surfaced by /me
    const user = await authService.getUserById(userId);
    if (!user) {
      throw ApiError.notFound("User not found");
    }
    const applicantProfile = (user as User & { applicantProfile?: unknown }).applicantProfile;
    if (applicantProfile) {
      candidateProfileText = JSON.stringify(applicantProfile, null, 2);
    }
    resumeText = buildDynamicResumeText(user, targetJob);
  }

  // 4. Run AI evaluation
  const evaluation = await runEvaluation(userId, jobPostingId, targetJob, resumeText, candidateProfileText);

  // 5. Determine auto-status based on score
  const autoStatus: ApplicationStatus =
    evaluation.overallScore >= AUTO_ACCEPT_THRESHOLD
      ? "Accepted"
      : evaluation.overallScore >= AUTO_REVIEW_THRESHOLD
        ? "Under Review"
        : "Rejected";

  // 6. Create the application with evaluation + auto-status
  const now = new Date();
  const applicationData = {
    userId,
    jobPostingId,
    status: autoStatus,
    coverNote: coverNote || null,
    resumeSource: resumeSource || null,
    resumeUrl: resumeUrl || null,
    agentEvaluation: evaluation,
    appliedAt: now,
    updatedAt: now,
  };

  const docRef = await db.collection(APPLICATIONS_COLLECTION).add(applicationData);

  logger.success(
    `User ${userId} applied to job ${jobPostingId} — Score: ${evaluation.overallScore}, Status: ${autoStatus}`
  );

  return {
    application: {
      id: docRef.id,
      userId,
      jobPostingId,
      status: autoStatus,
      coverNote: coverNote || undefined,
      resumeSource: resumeSource || undefined,
      resumeUrl: resumeUrl || undefined,
      agentEvaluation: evaluation,
      appliedAt: now,
      updatedAt: now,
    },
    evaluation,
  };
};

/**
 * Shared evaluation runner — used by both evaluateApplication and applyAndEvaluate.
 */
const runEvaluation = async (
  userId: string,
  jobPostingId: string,
  targetJob: FirebaseFirestore.DocumentData,
  resumeText: string,
  candidateProfileText?: string
): Promise<AgentEvaluation> => {
  // Get other jobs for recommendations
  const allJobsSnapshot = await db.collection(JOBS_COLLECTION).get();
  const otherJobs = allJobsSnapshot.docs
    .filter((d) => d.id !== jobPostingId)
    .slice(0, 10)
    .map((d) => {
      const data = d.data();
      return `- ID: ${d.id} | Title: ${data.title} | Company: ${data.companyName} | Skills: [${(data.requiredSkills || []).join(", ")}] | Level: ${data.roleLevel}`;
    })
    .join("\n");

  const prompt = `${candidateProfileText ? `## CANDIDATE PROFILE (/me)\n${candidateProfileText}\n\n---\n\n` : ""}## CANDIDATE RESUME SNAPSHOT
${resumeText}

---

## TARGET JOB POSTING
**Title:** ${targetJob.title}
**Company:** ${targetJob.companyName}
**Description:** ${targetJob.description}
**Required Skills:** [${(targetJob.requiredSkills || []).join(", ")}]
**Role Level:** ${targetJob.roleLevel || "Not specified"}
${targetJob.responsibilities ? `**Responsibilities:**\n${targetJob.responsibilities.map((r: string) => `  • ${r}`).join("\n")}` : ""}
${targetJob.requirements ? `**Requirements:**\n${targetJob.requirements.map((r: string) => `  • ${r}`).join("\n")}` : ""}

---

## OTHER AVAILABLE JOB POSTINGS
${otherJobs || "No other jobs available."}

---

Evaluate this candidate against the target job posting. When CANDIDATE PROFILE (/me) is present, treat it as the primary source of truth. Use the resume snapshot as a supporting summary only. Provide a score, strengths, weaknesses, suggestions, focus areas, and recommend 2-3 alternative jobs from the list above.`;

  logger.info(`Running AI evaluation for user ${userId} and job ${jobPostingId}`);

  try {
    const evaluation = await adkRuntime.runWithTemporaryAgent<AgentEvaluation>({
      agentName: "application_evaluator",
      userId,
      systemInstruction: APPLICATION_EVALUATOR_INSTRUCTION,
      prompt,
      responseSchema: {
        type: "OBJECT",
        properties: {
          overallScore: { type: "INTEGER", description: "Overall resume-job fit score (0-100)" },
          fitSummary: { type: "STRING", description: "A concise 2-3 sentence summary" },
          strengths: { type: "ARRAY", items: { type: "STRING" } },
          weaknesses: { type: "ARRAY", items: { type: "STRING" } },
          suggestions: { type: "ARRAY", items: { type: "STRING" } },
          focusAreas: { type: "ARRAY", items: { type: "STRING" } },
          recommendedJobs: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                jobId: { type: "STRING" },
                title: { type: "STRING" },
                company: { type: "STRING" },
                reason: { type: "STRING" },
              },
              required: ["jobId", "title", "company", "reason"],
            },
          },
        },
        required: [
          "overallScore",
          "fitSummary",
          "strengths",
          "weaknesses",
          "suggestions",
          "focusAreas",
          "recommendedJobs",
        ],
      },
    });

    logger.success(
      `Application evaluation complete for user ${userId}: score ${evaluation.overallScore}/100`
    );
    return evaluation;
  } catch (error) {
    logger.error("Evaluation agent failed", error);
    throw ApiError.internal("Failed to evaluate application. Please try again later.");
  }
};

export const applicationService = {
  applyToJob,
  getApplicationsByUser,
  getApplicationById,
  withdrawApplication,
  updateApplicationStatus,
  hasUserApplied,
  getApplicationsForJob,
  evaluateApplication,
  applyAndEvaluate,
};
