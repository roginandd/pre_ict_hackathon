// @ts-nocheck
// ─────────────────────────────────────────────────────────────
// Resume Controller
// Handles resume generation, PDF download, HR review,
// resume persistence, and file uploads.
// ─────────────────────────────────────────────────────────────
import type { Request, Response, NextFunction } from "express";
import { resumeService } from "../services/resume.service.js";
import { mvpMatchingService } from "../services/mvp-matching.service.js";
import { ApiError } from "../utils/ApiError.js";
import type { AuthenticatedRequest } from "../types/index.js";

/**
 * POST /api/v1/resume/generate
 * Protected — generates resume content using the AI agent.
 */
export const generate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { uid } = (req as AuthenticatedRequest).user;
    const resumeData = await resumeService.generateResumeContent(uid);

    res.status(200).json({
      success: true,
      message: "Resume generated successfully",
      data: { resume: resumeData },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/resume/pdf
 * Protected — generates a PDF from resume data.
 * Expects the (possibly user-edited) resume JSON in the request body.
 */
export const downloadPdf = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const resumeData = req.body;

    if (!resumeData || !resumeData.header || !resumeData.experience) {
      throw ApiError.badRequest(
        "Invalid resume data. Must include header, summary, experience, skills, and education."
      );
    }

    const pdfBuffer = await resumeService.generateResumePdf(resumeData);

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="resume.pdf"',
      "Content-Length": pdfBuffer.length.toString(),
    });

    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/resume/review
 * Protected — reviews a resume against a job posting using the HR agent.
 * Expects { resumeData, jobPostingId } in the request body.
 */
export const reviewForJob = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { uid } = (req as AuthenticatedRequest).user;
    const { resumeData, jobPostingId } = req.body;

    if (!resumeData || !resumeData.header || !resumeData.experience) {
      throw ApiError.badRequest("resumeData is required and must be a valid resume object");
    }

    if (!jobPostingId || typeof jobPostingId !== "string") {
      throw ApiError.badRequest("jobPostingId is required");
    }

    const review = await resumeService.reviewResumeForJob(uid, resumeData, jobPostingId);

    res.status(200).json({
      success: true,
      message: "Resume review completed",
      data: { review },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/resume/save
 * Protected — saves resume data (JSON) to the user's Firestore document.
 */
export const saveResume = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { uid } = (req as AuthenticatedRequest).user;
    const resumeData = req.body;

    if (!resumeData || !resumeData.header || !resumeData.experience) {
      throw ApiError.badRequest(
        "Invalid resume data. Must include header, summary, experience, skills, and education."
      );
    }

    await resumeService.saveResumeData(uid, resumeData);

    res.status(200).json({
      success: true,
      message: "Resume saved successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/resume
 * Protected — retrieves saved resume data from the user's Firestore document.
 */
export const getSavedResume = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { uid } = (req as AuthenticatedRequest).user;
    const resumeData = await resumeService.getSavedResumeData(uid);

    res.status(200).json({
      success: true,
      message: resumeData ? "Resume data retrieved" : "No saved resume found",
      data: { resume: resumeData },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/resume/upload
 * Protected — uploads a PDF resume file. File comes via multer middleware.
 */
export const uploadResume = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const file = req.file;

    if (!file) {
      throw ApiError.badRequest("No file uploaded. Please upload a PDF file.");
    }

    const resumeUrl = resumeService.getUploadedResumeUrl(file.filename);

    res.status(200).json({
      success: true,
      message: "Resume uploaded successfully",
      data: { resumeUrl },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/resume/extract-profile
 * Protected — extracts a structured applicant profile from pasted text or an uploaded PDF URL.
 *
 * Example body for pasted text:
 * {
 *   "resumeText": "Juan Dela Cruz\njuan.delacruz@example.com\nBackend Developer with 3 years of experience in Node.js, TypeScript, PostgreSQL, and Docker.\nAWS Certified Cloud Practitioner",
 *   "useAiCertNormalization": true
 * }
 *
 * Example body for uploaded PDF:
 * {
 *   "resumeUrl": "http://localhost:3000/uploads/resumes/sample-resume.pdf",
 *   "useAiCertNormalization": true
 * }
 */
export const extractProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { uid } = (req as AuthenticatedRequest).user;
    const { resumeText, resumeUrl, useAiCertNormalization } = req.body ?? {};

    const result = await mvpMatchingService.extractApplicantProfile({
      userId: uid,
      resumeText,
      resumeUrl,
      useAiCertNormalization: Boolean(useAiCertNormalization)
    });

    res.status(200).json({
      success: true,
      message: "Applicant profile extracted successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export const resumeController = {
  generate,
  downloadPdf,
  reviewForJob,
  saveResume,
  getSavedResume,
  uploadResume,
  extractProfile,
};
