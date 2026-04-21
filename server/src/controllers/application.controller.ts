// @ts-nocheck
// ─────────────────────────────────────────────────────────────
// Application Controller
// Handles job application CRUD operations.
// ─────────────────────────────────────────────────────────────
import type { Request, Response, NextFunction } from "express";
import { applicationService } from "../services/application.service.js";
import { resumeService } from "../services/resume.service.js";
import { ApiError } from "../utils/ApiError.js";
import type { AuthenticatedRequest, ApplicationStatus } from "../types/index.js";

const VALID_STATUSES: ApplicationStatus[] = [
  "Pending",
  "Under Review",
  "Accepted",
  "Rejected",
  "Withdrawn",
];

/**
 * POST /api/v1/applications
 * Protected — apply to a job posting.
 */
export const applyToJob = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { uid } = (req as AuthenticatedRequest).user;
    const { jobPostingId, coverNote, resumeSource, resumeUrl, agentEvaluation } = req.body;

    if (!jobPostingId || typeof jobPostingId !== "string") {
      throw ApiError.badRequest("jobPostingId is required");
    }

    if (coverNote && typeof coverNote !== "string") {
      throw ApiError.badRequest("coverNote must be a string");
    }

    const application = await applicationService.applyToJob(
      uid,
      jobPostingId,
      coverNote?.trim(),
      resumeSource,
      resumeUrl,
      agentEvaluation
    );

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      data: { application },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/applications
 * Protected — get current user's applications with job info.
 */
export const getMyApplications = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { uid } = (req as AuthenticatedRequest).user;
    const applications = await applicationService.getApplicationsByUser(uid);

    res.status(200).json({
      success: true,
      message: `Found ${applications.length} applications`,
      data: { applications },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/applications/:id
 * Protected — get a specific application (owner only).
 */
export const getApplicationById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { uid } = (req as AuthenticatedRequest).user;
    const { id } = req.params;

    const application = await applicationService.getApplicationById(id as string);
    if (!application) {
      throw ApiError.notFound("Application not found");
    }

    if (application.userId !== uid) {
      throw ApiError.forbidden("You can only view your own applications");
    }

    res.status(200).json({
      success: true,
      message: "Application retrieved",
      data: { application },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/applications/:id/withdraw
 * Protected — withdraw an application (owner only, Pending/Under Review).
 */
export const withdrawApplication = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { uid } = (req as AuthenticatedRequest).user;
    const { id } = req.params;

    const application = await applicationService.withdrawApplication(uid, id as string);

    res.status(200).json({
      success: true,
      message: "Application withdrawn successfully",
      data: { application },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/applications/:id/status
 * Admin/system — update application status.
 */
export const updateApplicationStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !VALID_STATUSES.includes(status)) {
      throw ApiError.badRequest(`Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}`);
    }

    const application = await applicationService.updateApplicationStatus(
      id as string,
      status as ApplicationStatus
    );

    res.status(200).json({
      success: true,
      message: `Application status updated to "${status}"`,
      data: { application },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/applications/evaluate
 * Protected — AI evaluates resume against a job posting (preview, no application created).
 */
export const evaluateApplication = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { uid } = (req as AuthenticatedRequest).user;
    const { jobPostingId, resumeSource, resumeUrl } = req.body;

    if (!jobPostingId || typeof jobPostingId !== "string") {
      throw ApiError.badRequest("jobPostingId is required");
    }

    if (!resumeSource || !["profile", "uploaded"].includes(resumeSource)) {
      throw ApiError.badRequest("resumeSource must be 'profile' or 'uploaded'");
    }

    if (resumeSource === "uploaded" && !resumeUrl) {
      throw ApiError.badRequest("resumeUrl is required when resumeSource is 'uploaded'");
    }

    const evaluation = await applicationService.evaluateApplication(
      uid,
      jobPostingId,
      resumeSource,
      resumeUrl
    );

    res.status(200).json({
      success: true,
      message: "Application evaluated successfully",
      data: { evaluation },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/applications/apply-and-evaluate
 * Protected — Single-call pipeline: generates dynamic resume (or reads uploaded PDF),
 * evaluates it against the job, auto-accepts/rejects, and creates the application.
 *
 * Body: { jobPostingId, coverNote?, resumeSource?, resumeUrl? }
 * Returns: { application, evaluation }
 */
export const applyAndEvaluate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { uid } = (req as AuthenticatedRequest).user;
    const { jobPostingId, coverNote, resumeSource, resumeUrl } = req.body;

    if (!jobPostingId || typeof jobPostingId !== "string") {
      throw ApiError.badRequest("jobPostingId is required");
    }

    if (resumeSource && !["profile", "uploaded"].includes(resumeSource)) {
      throw ApiError.badRequest("resumeSource must be 'profile' or 'uploaded'");
    }

    if (resumeSource === "uploaded" && !resumeUrl) {
      throw ApiError.badRequest("resumeUrl is required when resumeSource is 'uploaded'");
    }

    const result = await applicationService.applyAndEvaluate(
      uid,
      jobPostingId,
      coverNote?.trim(),
      resumeSource || "profile",
      resumeUrl
    );

    const statusMsg =
      result.application.status === "Accepted"
        ? "Congratulations! Your application has been accepted."
        : "Unfortunately, your application did not meet the requirements.";

    res.status(201).json({
      success: true,
      message: statusMsg,
      data: {
        application: result.application,
        evaluation: result.evaluation,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/applications/preview-resume
 * Protected — generates a full AI-tailored resume preview for a specific job.
 * Returns the structured ResumeOutput (Harvard format) adapted to the job.
 *
 * Body: { jobPostingId }
 */
export const previewResume = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { uid } = (req as AuthenticatedRequest).user;
    const { jobPostingId } = req.body;

    if (!jobPostingId || typeof jobPostingId !== "string") {
      throw ApiError.badRequest("jobPostingId is required");
    }

    const resume = await resumeService.generateJobTailoredResumeContent(uid, jobPostingId);

    res.status(200).json({
      success: true,
      message: "Job-tailored resume generated successfully",
      data: { resume },
    });
  } catch (error) {
    next(error);
  }
};
