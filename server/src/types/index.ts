// @ts-nocheck
import type { Request, Response, NextFunction } from "express";

// ─────────────────────────────────────────────────────────────
// Generic API Response
// ─────────────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  details?: unknown;
}

// Async handler type
export type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<void>;

// ─────────────────────────────────────────────────────────────
// User (Firestore: `users` collection, keyed by Firebase UID)
// ─────────────────────────────────────────────────────────────
export interface WorkExperience {
  id: string;
  role: string;
  company: string;
  startMonth: string; // e.g. "January"
  startYear: number; // e.g. 2020
  endMonth?: string; // Optional for current roles
  endYear?: number; // Optional for current roles
  isCurrent: boolean;
  description: string;
  skillsUsed: string[];
}

export interface EducationEntry {
  id: string;
  institution: string;
  address: string;
  schoolYear: string; // e.g. "2020-2021"
}

export interface ProjectEntry {
  id: string;
  title: string;
  techStack: string[];
  description: string;
  link?: string;
}

export interface SocialLinks {
  email?: string;
  facebook?: string;
  github?: string;
  linkedin?: string;
}
export interface Project {
  id: string;
  name: string;
  description: string;
  techStack: string[];
  link?: string;
  startDate: string; // e.g. "January 2024"
  endDate?: string; // e.g. "March 2024" or omitted if ongoing
  highlights: string[];
}

export interface ResumeProject {
  name: string;
  description: string;
  techStack: string[];
  link?: string;
  highlights: string[];
}

export interface ResumeDataServer {
  header: {
    name: string;
    email: string;
    phone: string;
    address: string;
    linkedin: string;
  };
  summary: string;
  experience: {
    role: string;
    company: string;
    location: string;
    startDate: string;
    endDate: string;
    bullets: string[];
  }[];
  skills: string[];
  education: {
    institution: string;
    degree: string;
    year: string;
    details?: string[];
  }[];
  projects?: ResumeProject[];
}

export interface User {
  id: string; // Firebase Auth UID
  googleId: string; // Google OAuth sub
  email: string;
  name: string;
  photoUrl?: string;
  skills: string[]; // Global skills (aggregate of experience + manual)
  experiences: WorkExperience[];
  education: EducationEntry[];
  projects: ProjectEntry[]; // Stored as ProjectEntry (title, techStack, description, link)
  socialLinks: SocialLinks;
  savedJobIds: string[]; // IDs of job postings the user has saved
  resumeData?: ResumeDataServer;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserDto {
  name: string;
  email: string;
}

export interface UpdateUserDto {
  name?: string;
  email?: string;
  skills?: string[];
  education?: EducationEntry[];
  projects?: ProjectEntry[];
  socialLinks?: SocialLinks;
}

export interface AddEducationDto {
  institution: string;
  address: string;
  schoolYear: string;
}

export interface AddProjectDto {
  title: string;
  techStack: string[];
  description: string;
  link?: string;
}

export interface UpdateSocialLinksDto {
  email?: string;
  facebook?: string;
  github?: string;
  linkedin?: string;
}

export interface AddExperienceDto {
  role: string;
  company: string;
  startMonth: string;
  startYear: number;
  endMonth?: string;
  endYear?: number;
  isCurrent: boolean;
  description: string;
  skillsUsed: string[];
}

export interface AddProjectDto {
  name: string;
  description: string;
  techStack: string[];
  link?: string;
  startDate: string;
  endDate?: string;
  highlights: string[];
}

export interface UpdateProjectDto {
  name?: string;
  description?: string;
  techStack?: string[];
  link?: string;
  startDate?: string;
  endDate?: string;
  highlights?: string[];
}

export interface UpdateSkillsDto {
  skills: string[];
}

// ─────────────────────────────────────────────────────────────
// Job Posting (Firestore: `jobPostings` collection)
// ─────────────────────────────────────────────────────────────
export type RoleLevel = "Intern" | "Junior" | "Mid" | "Senior";
export type JobType = "Full-time" | "Part-time" | "Contract" | "Freelance";
export type WorkMode = "Remote" | "On-site" | "Hybrid";

export interface JobPosting {
  id: string;
  companyName: string;
  title: string;
  description: string;
  requiredSkills: string[]; // e.g. ["ASP.NET Core", "C#", "React"]
  roleLevel: RoleLevel;
  industry: string; // e.g. "FinTech", "HealthTech"
  createdAt: Date;

  // ── Extended fields ──
  location?: string; // e.g. "San Francisco, CA"
  jobType?: JobType;
  workMode?: WorkMode;
  salaryMin?: number; // e.g. 80000
  salaryMax?: number; // e.g. 110000
  salaryCurrency?: string; // e.g. "USD", "PHP"
  responsibilities?: string[]; // "What You Will Do"
  requirements?: string[]; // "Requirements" (qualifications)
  companyDescription?: string;
  companySize?: string; // e.g. "200-500"
  companyFounded?: number; // e.g. 2018
  companyWebsite?: string;
  companyLogoUrl?: string;
}

// ─────────────────────────────────────────────────────────────
// AI Job Match (returned from the recommendation engine)
// ─────────────────────────────────────────────────────────────
export interface JobMatch {
  jobPostingId: string;
  companyName: string;
  title: string;
  roleLevel: RoleLevel;
  industry: string;
  requiredSkills: string[];
  matchScore: number; // 0–100
  matchReason: string; // AI-generated explanation

  // ── Extended fields from JobPosting ──
  location?: string;
  jobType?: JobType;
  workMode?: WorkMode;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
}

export interface RecommendationResponse {
  recommendations: JobMatch[];
}

// ─────────────────────────────────────────────────────────────
// Authenticated Request (attached by auth middleware)
// ─────────────────────────────────────────────────────────────
export interface AuthenticatedRequest extends Request {
  user: {
    uid: string;
    email: string;
    name: string;
  };
}

// ─────────────────────────────────────────────────────────────
// Job Application (Firestore: `jobApplications` collection)
// ─────────────────────────────────────────────────────────────
export type ApplicationStatus = "Pending" | "Under Review" | "Accepted" | "Rejected" | "Withdrawn";

export interface AgentEvaluation {
  overallScore: number;
  fitSummary: string;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  focusAreas: string[];
  recommendedJobs: {
    jobId: string;
    title: string;
    company: string;
    reason: string;
  }[];
}

export interface JobApplication {
  id: string;
  userId: string;
  jobPostingId: string;
  status: ApplicationStatus;
  coverNote?: string;
  resumeSource?: "profile" | "uploaded";
  resumeUrl?: string;
  agentEvaluation?: AgentEvaluation;
  appliedAt: Date;
  updatedAt: Date;
}

/** What the client sends when applying to a job. */
export interface ApplyJobDto {
  jobPostingId: string;
  coverNote?: string;
  resumeSource?: "profile" | "uploaded";
  resumeUrl?: string;
  agentEvaluation?: AgentEvaluation;
}

/** Admin/system use — change application status. */
export interface UpdateApplicationStatusDto {
  status: ApplicationStatus;
}

/** Application joined with basic job info for list views. */
export interface JobApplicationWithJob extends JobApplication {
  job: {
    title: string;
    companyName: string;
    roleLevel: RoleLevel;
    industry: string;
    location?: string;
    jobType?: JobType;
    workMode?: WorkMode;
  };
}
