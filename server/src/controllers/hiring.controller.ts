import type { Request, Response, NextFunction } from "express";
import {
  hiringDecisionService,
  type GenerateFinalDecisionInput,
} from "../services/hiringDecision.service.js";
import { db } from "../config/firebase.js";
import { logger } from "../utils/logger.js";
import { randomUUID } from "crypto";
import type {
  FinalEvaluation,
  TechnicalFinalEvaluation,
  JobFitFinalEvaluation,
} from "../features/voice-chat/types/index.js";

/**
 * POST /api/v1/hiring/final-decision
 *
 * Generates the final cross-phase hiring decision.
 * Body: { applicationId, jobPostingId, phase1Evaluation, phase2Evaluation, phase3Evaluation }
 */
export async function generateFinalDecision(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = (req as any).user?.uid as string | undefined;
    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const { applicationId, jobPostingId, phase1Evaluation, phase2Evaluation, phase3Evaluation } =
      req.body as {
        applicationId: string;
        jobPostingId: string;
        phase1Evaluation: FinalEvaluation;
        phase2Evaluation: TechnicalFinalEvaluation;
        phase3Evaluation: JobFitFinalEvaluation;
      };

    if (
      !applicationId ||
      !jobPostingId ||
      !phase1Evaluation ||
      !phase2Evaluation ||
      !phase3Evaluation
    ) {
      res.status(400).json({
        success: false,
        message:
          "Missing required fields: applicationId, jobPostingId, phase1Evaluation, phase2Evaluation, phase3Evaluation",
      });
      return;
    }

    // Fetch application for resume evaluation data
    const appDoc = await db.collection("jobApplications").doc(applicationId).get();
    if (!appDoc.exists) {
      res.status(404).json({ success: false, message: "Application not found" });
      return;
    }
    const appData = appDoc.data()!;

    // Fetch job posting for context
    const jobDoc = await db.collection("jobPostings").doc(jobPostingId).get();
    if (!jobDoc.exists) {
      res.status(404).json({ success: false, message: "Job posting not found" });
      return;
    }
    const jobData = jobDoc.data()!;

    const resumeScore = appData.agentEvaluation?.overallScore ?? 50;
    const resumeStrengths: string[] = appData.agentEvaluation?.strengths ?? [];
    const resumeWeaknesses: string[] = appData.agentEvaluation?.weaknesses ?? [];

    const input: GenerateFinalDecisionInput = {
      applicationId,
      jobPostingId,
      userId,
      roleLevel: jobData.roleLevel ?? "Mid",
      jobTitle: jobData.title ?? "Unknown",
      companyName: jobData.companyName ?? "Unknown",
      resumeScore,
      resumeStrengths,
      resumeWeaknesses,
      phase1Evaluation,
      phase2Evaluation,
      phase3Evaluation,
    };

    logger.info(`Generating final hiring decision for user=${userId}, job=${jobPostingId}`);
    const decision = await hiringDecisionService.generateFinalDecision(input);

    // Save unified hiring session
    const sessionId = randomUUID();
    await hiringDecisionService.saveSession({
      id: sessionId,
      userId,
      applicationId,
      jobPostingId,
      resumeScore,
      phase1Evaluation,
      phase2Evaluation,
      phase3Evaluation,
      finalDecision: decision,
      startedAt: new Date(),
      completedAt: new Date(),
      status: "completed",
    });

    // Update application status based on decision
    const statusMap: Record<string, string> = {
      offer_extended: "Accepted",
      conditional_offer: "Accepted",
      talent_pool: "Under Review",
      rejected: "Rejected",
    };
    await db
      .collection("jobApplications")
      .doc(applicationId)
      .update({
        interviewDecision: decision.decision,
        interviewScore: decision.overallScore,
        updatedAt: new Date(),
        status: statusMap[decision.decision] ?? appData.status,
      });

    res.json({ success: true, data: decision });
  } catch (err) {
    next(err);
  }
}
