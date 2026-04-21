import { Request, Response } from "express";
import { sessionService } from "../services/session.service.js";
import { jobPostingService } from "../services/jobPosting.service.js";
import { interviewService } from "../services/interview.service.js";
import type { ApiResponse } from "../../../types/index.js";
import type { VoiceChatSessionMeta, JobPosting, InterviewRecord } from "../types/index.js";

export const voiceChatController = {
  /**
   * GET /voice-chat/status
   * Returns voice chat service status and active session count.
   */
  getStatus: async (
    _req: Request,
    res: Response<ApiResponse<{ activeSessions: number }>>
    // _next: NextFunction
  ): Promise<void> => {
    res.json({
      success: true,
      message: "Voice chat service is running",
      data: {
        activeSessions: sessionService.getActiveSessionCount(),
      },
    });
  },

  /**
   * GET /voice-chat/sessions
   * Returns all active voice chat sessions (for admin/debug purposes).
   */
  getSessions: async (
    _req: Request,
    res: Response<ApiResponse<VoiceChatSessionMeta[]>>
    // _next: NextFunction
  ): Promise<void> => {
    const sessions = sessionService.getActiveSessions();
    res.json({
      success: true,
      message: "Active sessions retrieved",
      data: sessions,
    });
  },

  /**
   * GET /voice-chat/job-postings
   * Returns all available job postings for interview selection.
   */
  getJobPostings: async (
    _req: Request,
    res: Response<ApiResponse<JobPosting[]>>
    // _next: NextFunction
  ): Promise<void> => {
    try {
      const postings = await jobPostingService.listAll();
      res.json({
        success: true,
        message: "Job postings retrieved",
        data: postings,
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Failed to retrieve job postings",
      });
    }
  },

  /**
   * GET /voice-chat/job-postings/:id
   * Returns a single job posting by ID.
   */
  getJobPosting: async (
    req: Request,
    res: Response<ApiResponse<JobPosting | null>>
    // _next: NextFunction
  ): Promise<void> => {
    try {
      const posting = await jobPostingService.getById(req.params.id as string);
      if (!posting) {
        res.status(404).json({
          success: false,
          message: "Job posting not found",
        });
        return;
      }
      res.json({
        success: true,
        message: "Job posting retrieved",
        data: posting,
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Failed to retrieve job posting",
      });
    }
  },

  /**
   * GET /voice-chat/interviews/:id
   * Returns a stored interview record by Firestore document ID.
   */
  getInterviewRecord: async (
    req: Request,
    res: Response<ApiResponse<InterviewRecord | null>>
    // _next: NextFunction
  ): Promise<void> => {
    try {
      const record = await interviewService.getInterviewRecord(req.params.id as string);
      if (!record) {
        res.status(404).json({
          success: false,
          message: "Interview record not found",
        });
        return;
      }
      res.json({
        success: true,
        message: "Interview record retrieved",
        data: record,
      });
    } catch {
      res.status(500).json({
        success: false,
        message: "Failed to retrieve interview record",
      });
    }
  },
};
