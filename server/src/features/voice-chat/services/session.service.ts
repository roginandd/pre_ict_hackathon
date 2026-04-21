import { randomUUID } from "crypto";
import type { Chat } from "@google/genai";
import { geminiService } from "./gemini.service.js";
import { logger } from "../../../utils/logger.js";
import type {
  VoiceChatSessionMeta,
  InterviewState,
  TechnicalInterviewState,
  JobFitInterviewState,
} from "../types/index.js";

interface SessionEntry {
  chat: Chat;
  meta: VoiceChatSessionMeta;
  /** Present only for introduction-interview-mode sessions */
  interviewState?: InterviewState;
  /** Present only for technical-interview-mode sessions */
  technicalInterviewState?: TechnicalInterviewState;
  /** Present only for job-fit-interview-mode sessions */
  jobFitInterviewState?: JobFitInterviewState;
}

class SessionService {
  private sessions = new Map<string, SessionEntry>();

  /**
   * Create a new voice-chat session with a Gemini chat instance.
   * Optionally accepts a custom system instruction for the AI.
   */
  createSession(options?: {
    systemInstruction?: string;
    interviewMode?: boolean;
    jobPostingId?: string;
    interviewState?: InterviewState;
    technicalInterviewState?: TechnicalInterviewState;
    jobFitInterviewState?: JobFitInterviewState;
  }): VoiceChatSessionMeta {
    const id = randomUUID();
    const chat = geminiService.createChat(options?.systemInstruction);

    const meta: VoiceChatSessionMeta = {
      id,
      createdAt: new Date(),
      messageCount: 0,
      interviewMode: options?.interviewMode ?? false,
      jobPostingId: options?.jobPostingId,
    };

    this.sessions.set(id, {
      chat,
      meta,
      interviewState: options?.interviewState,
      technicalInterviewState: options?.technicalInterviewState,
      jobFitInterviewState: options?.jobFitInterviewState,
    });
    logger.info(`Voice-chat session created: ${id} (interview: ${meta.interviewMode})`);
    return meta;
  }

  /**
   * Get the Gemini Chat instance for a session.
   */
  getChat(sessionId: string): Chat | undefined {
    return this.sessions.get(sessionId)?.chat;
  }

  /**
   * Get session metadata.
   */
  getSessionMeta(sessionId: string): VoiceChatSessionMeta | undefined {
    return this.sessions.get(sessionId)?.meta;
  }

  /**
   * Get the interview state for an interview session.
   */
  getInterviewState(sessionId: string): InterviewState | undefined {
    return this.sessions.get(sessionId)?.interviewState;
  }

  /**
   * Get the technical interview state for a technical interview session.
   */
  getTechnicalInterviewState(sessionId: string): TechnicalInterviewState | undefined {
    return this.sessions.get(sessionId)?.technicalInterviewState;
  }

  /**
   * Get the job fit interview state for a job fit interview session.
   */
  getJobFitInterviewState(sessionId: string): JobFitInterviewState | undefined {
    return this.sessions.get(sessionId)?.jobFitInterviewState;
  }

  /**
   * Increment the message count for a session.
   */
  incrementMessageCount(sessionId: string): void {
    const entry = this.sessions.get(sessionId);
    if (entry) {
      entry.meta.messageCount += 1;
    }
  }

  /**
   * Destroy a session and free resources.
   */
  destroySession(sessionId: string): boolean {
    const deleted = this.sessions.delete(sessionId);
    if (deleted) {
      logger.info(`Voice-chat session destroyed: ${sessionId}`);
    }
    return deleted;
  }

  /**
   * Get all active session IDs.
   */
  getActiveSessions(): VoiceChatSessionMeta[] {
    return Array.from(this.sessions.values()).map((entry) => entry.meta);
  }

  /**
   * Get the total number of active sessions.
   */
  getActiveSessionCount(): number {
    return this.sessions.size;
  }
}

export const sessionService = new SessionService();
