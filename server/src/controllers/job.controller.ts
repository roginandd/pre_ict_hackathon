// @ts-nocheck
// ─────────────────────────────────────────────────────────────
// Job Controller
// Handles job listing, AI-powered recommendations, and seeding.
// ─────────────────────────────────────────────────────────────
import type { Request, Response, NextFunction } from "express";
import { jobService } from "../services/job.service.js";
import { recommendationService } from "../services/recommendation.service.js";
import { authService } from "../services/auth.service.js";
import { applicationService } from "../services/application.service.js";
import { mvpMatchingService } from "../services/mvp-matching.service.js";
import {
  assessOpportunityRequestSchema,
  assessJobOpportunityForUser,
  type AssessOpportunityRequest
} from "../services/job-opportunity-assessment.service.js";
import { ApiError } from "../utils/ApiError.js";
import type { AuthenticatedRequest, JobPosting } from "../types/index.js";

/**
 * GET /api/v1/jobs
 * Public — returns all available job postings.
 */
export const getAllJobs = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const jobs = await jobService.getAllJobPostings();

    res.status(200).json({
      success: true,
      message: `Found ${jobs.length} job postings`,
      data: { jobs },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/jobs/recommendations
 * Protected — generates AI-powered job recommendations for the authenticated user.
 *
 * Flow:
 * 1. Fetch the user's skills from Firestore
 * 2. Fetch all available job postings
 * 3. Run them through the ADK LlmAgent recommendation engine
 * 4. Return the scored, sorted results
 */
export const getRecommendations = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { uid } = (req as AuthenticatedRequest).user;

    // Get the user's skills
    const user = await authService.getUserById(uid);
    if (!user) {
      throw ApiError.notFound("User not found");
    }

    if (user.skills.length === 0) {
      throw ApiError.badRequest(
        "Please complete your profile by adding skills before requesting recommendations."
      );
    }

    // Fetch all available jobs
    const jobs = await jobService.getAllJobPostings();
    if (jobs.length === 0) {
      res.status(200).json({
        success: true,
        message: "No job postings available yet",
        data: { recommendations: [] },
      });
      return;
    }

    // Run the AI recommendation engine
    const { filter } = req.query;
    const recommendations = await recommendationService.getRecommendations(
      uid,
      user.skills,
      jobs,
      filter as string
    );

    res.status(200).json({
      success: true,
      message: `Generated ${recommendations.length} AI-powered recommendations`,
      data: { recommendations },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/jobs/:id
 * Public — returns a single job posting with full details.
 * If authenticated, also returns whether the user has applied.
 */
export const getJobById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const job = await jobService.getJobPostingById(id as string);

    if (!job) {
      throw ApiError.notFound("Job posting not found");
    }

    // Check if authenticated user has already applied
    let hasApplied = false;
    const authReq = req as AuthenticatedRequest;
    if (authReq.user?.uid) {
      hasApplied = await applicationService.hasUserApplied(authReq.user.uid, id as string);
    }

    res.status(200).json({
      success: true,
      message: "Job posting retrieved",
      data: { job, hasApplied },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/jobs/seed
 * Dev-only — seeds the jobPostings collection with sample data.
 */
export const seedJobs = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await jobService.seedJobPostings();

    const jobs = await jobService.getAllJobPostings();

    res.status(200).json({
      success: true,
      message: `Job postings seeded. Total: ${jobs.length}`,
      data: { jobs },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/jobs/reseed
 * Dev-only — force re-seeds the jobPostings collection (deletes and re-creates).
 */
export const reseedJobs = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await jobService.reseedJobPostings();

    const jobs = await jobService.getAllJobPostings();

    res.status(200).json({
      success: true,
      message: "Job postings re-seeded. Total: ${jobs.length}",
      data: { jobs },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/jobs/:id/save
 * Protected — saves a job posting to the user's profile.
 */
export const saveJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { uid } = (req as AuthenticatedRequest).user;
    const { id } = req.params;

    const job = await jobService.getJobPostingById(id as string);
    if (!job) {
      throw ApiError.notFound("Job posting not found");
    }

    const savedJobIds = await authService.saveJob(uid, id as string);

    res.status(200).json({
      success: true,
      message: "Job saved successfully",
      data: { savedJobIds },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/jobs/:id/save
 * Protected — removes a job posting from the user's saved list.
 */
export const unsaveJob = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { uid } = (req as AuthenticatedRequest).user;
    const { id } = req.params;

    const savedJobIds = await authService.unsaveJob(uid, id as string);

    res.status(200).json({
      success: true,
      message: "Job unsaved successfully",
      data: { savedJobIds },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/jobs/saved
 * Protected — returns all job postings saved by the current user.
 */
export const getSavedJobs = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { uid } = (req as AuthenticatedRequest).user;

    const user = await authService.getUserById(uid);
    if (!user) {
      throw ApiError.notFound("User not found");
    }

    if (user.savedJobIds.length === 0) {
      res.status(200).json({
        success: true,
        message: "No saved jobs found",
        data: { jobs: [] },
      });
      return;
    }

    // Fetch all saved job postings in parallel
    const jobPromises = user.savedJobIds.map((id) => jobService.getJobPostingById(id));
    const jobs = (await Promise.all(jobPromises)).filter((job): job is JobPosting => job !== null);

    res.status(200).json({
      success: true,
      message: `Found ${jobs.length} saved job postings`,
      data: { jobs },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/jobs/filters
 * Protected — returns AI-orchestrated job filters tailored to the user's skills.
 */
export const getJobFilters = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { uid } = (req as AuthenticatedRequest).user;

    // Fetch user's skills from the database
    const user = await authService.getUserById(uid);
    const userSkills: string[] = user?.skills || [];

    const jobs = await jobService.getAllJobPostings();
    const filters = await recommendationService.getJobFilters(jobs, userSkills);

    res.status(200).json({
      success: true,
      message: "Job filters orchestrated successfully",
      data: { filters },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/jobs/matches
 * Protected — deterministic job matches for the authenticated user's applicant profile.
 *
 * Example query:
 * /api/v1/jobs/matches?topK=10&desiredJobTitle=Backend%20Developer&workSetup=Hybrid&employmentType=Full-time
 */
export const getMatches = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { uid } = (req as AuthenticatedRequest).user;
    const { topK, desiredJobTitle, workSetup, employmentType } = req.query;

    const matches = await mvpMatchingService.getJobMatchesForUser({
      userId: uid,
      topK: topK ? Number(topK) : undefined,
      desiredJobTitle: desiredJobTitle as string | undefined,
      workSetup: workSetup as string | undefined,
      employmentType: employmentType as string | undefined
    });

    res.status(200).json({
      success: true,
      message: `Generated ${matches.length} deterministic matches`,
      data: { matches }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/jobs/learning-recommendations
 * Protected — returns deterministic learning recommendations for missing skills/certifications.
 *
 * Example body:
 * {
 *   "missingSkills": ["React", "TypeScript", "Communication"],
 *   "missingCertifications": ["AWS Certified Cloud Practitioner"]
 * }
 */
export const getLearningRecommendations = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { missingSkills = [], missingCertifications = [] } = req.body ?? {};
    if (!Array.isArray(missingSkills) || !Array.isArray(missingCertifications)) {
      throw ApiError.badRequest("missingSkills and missingCertifications must be arrays");
    }

    const recommendations = await mvpMatchingService.getLearningRecommendations(
      missingSkills,
      missingCertifications
    );

    res.status(200).json({
      success: true,
      message: `Found ${recommendations.length} learning recommendations`,
      data: { recommendations }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/jobs/assess-opportunity
 * Protected — uses the authenticated user's applicant profile and AI to assess a job opportunity.
 *
 * Body shape:
 * {
 *   "jobId": "firestore_job_doc_id",
 *   "tone": "Professional and growth-oriented"
 * }
 */
export const assessOpportunity = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { uid } = (req as AuthenticatedRequest).user;
    const request = assessOpportunityRequestSchema.parse(req.body ?? {}) as AssessOpportunityRequest;
    const assessment = await assessJobOpportunityForUser(uid, request);

    res.status(200).json({
      success: true,
      message: "Job opportunity assessed successfully",
      data: { assessment }
    });
  } catch (error) {
    next(error);
  }
};
