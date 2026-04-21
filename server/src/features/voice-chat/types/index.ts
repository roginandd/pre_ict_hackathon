// ── Client → Server WebSocket Messages ──

export interface StartSessionMessage {
  type: "start_session";
  /** If provided, starts an interview session for the given job posting */
  jobPostingId?: string;
}

export interface AudioMessage {
  type: "audio_message";
  audio: string; // base64-encoded audio data
  mimeType: string; // e.g. "audio/webm;codecs=opus"
}

export interface EndSessionMessage {
  type: "end_session";
}

export interface StartTechnicalSessionMessage {
  type: "start_technical_session";
  /** Job posting ID to base technical questions on */
  jobPostingId: string;
}

export interface CodeSubmitMessage {
  type: "code_submit";
  /** The problem index (0-based) the code is for */
  problemIndex: number;
  /** The submitted code */
  code: string;
  /** Programming language used */
  language: string;
}

export interface StartJobFitSessionMessage {
  type: "start_job_fit_session";
  /** Job posting ID to base job fit questions on */
  jobPostingId: string;
}

export type ClientMessage =
  | StartSessionMessage
  | AudioMessage
  | EndSessionMessage
  | StartTechnicalSessionMessage
  | CodeSubmitMessage
  | StartJobFitSessionMessage;

// ── Server → Client WebSocket Messages ──

export interface SessionStartedMessage {
  type: "session_started";
  sessionId: string;
}

export interface ProcessingMessage {
  type: "processing";
}

export interface ResponseTextMessage {
  type: "response_text";
  text: string;
}

export interface ResponseAudioMessage {
  type: "response_audio";
  audio: string; // base64-encoded audio
  mimeType: string;
}

export interface ErrorMessage {
  type: "error";
  message: string;
}

export interface SessionEndedMessage {
  type: "session_ended";
}

/** Sent to show what the backend transcribed from the user's audio */
export interface UserTranscriptMessage {
  type: "user_transcript";
  transcript: string;
}

/** Sent when an interview session starts. Includes job info. */
export interface InterviewStartedMessage {
  type: "interview_started";
  jobPosting: JobPostingSummary;
  totalQuestions: number;
}

/** Per-question structured feedback sent after each answer */
export interface QuestionFeedbackMessage {
  type: "question_feedback";
  questionNumber: number;
  phase: InterviewPhase;
  question: string;
  feedback: QuestionFeedback;
}

/** Sent when the entire interview is complete with final evaluation */
export interface InterviewCompleteMessage {
  type: "interview_complete";
  evaluation: FinalEvaluation;
}

/** Interview progress update */
export interface InterviewProgressMessage {
  type: "interview_progress";
  currentQuestion: number;
  totalQuestions: number;
  phase: InterviewPhase;
}

// ── Technical Interview Server → Client Messages ──

/** Sent when a technical interview session starts */
export interface TechnicalInterviewStartedMessage {
  type: "technical_interview_started";
  jobPosting: JobPostingSummary;
  totalProblems: number;
  totalVerbalQuestions: number;
}

/** A coding problem delivered to the client */
export interface TechnicalProblemMessage {
  type: "technical_problem";
  problemIndex: number;
  totalProblems: number;
  problem: CodingProblem;
}

/** Per-problem feedback after code submission + verbal explanation */
export interface CodeFeedbackMessage {
  type: "code_feedback";
  problemIndex: number;
  feedback: CodingProblemFeedback;
}

/** Progress update for technical interview */
export interface TechnicalProgressMessage {
  type: "technical_progress";
  currentProblem: number;
  totalProblems: number;
  phase: TechnicalInterviewPhase;
}

/** Final technical evaluation */
export interface TechnicalInterviewCompleteMessage {
  type: "technical_interview_complete";
  evaluation: TechnicalFinalEvaluation;
}

/** A verbal technical question delivered to the client */
export interface VerbalQuestionMessage {
  type: "verbal_question";
  questionIndex: number;
  totalVerbalQuestions: number;
  question: VerbalTechnicalQuestion;
}

/** Per-verbal-question feedback after the candidate answers */
export interface VerbalQuestionFeedbackMessage {
  type: "verbal_question_feedback";
  questionIndex: number;
  feedback: VerbalQuestionFeedback;
}

// ── Job Fit Interview Server → Client Messages ──

/** Sent when a job fit interview session starts */
export interface JobFitInterviewStartedMessage {
  type: "job_fit_interview_started";
  jobPosting: JobPostingSummary;
  totalQuestions: number;
  questions: JobFitQuestion[];
}

/** Progress update for job fit interview */
export interface JobFitProgressMessage {
  type: "job_fit_progress";
  currentQuestion: number;
  totalQuestions: number;
  category: JobFitQuestionCategory;
}

/** Per-question feedback for job fit interview */
export interface JobFitQuestionFeedbackMessage {
  type: "job_fit_question_feedback";
  questionIndex: number;
  category: JobFitQuestionCategory;
  question: string;
  feedback: JobFitQuestionFeedback;
}

/** Final job fit evaluation */
export interface JobFitInterviewCompleteMessage {
  type: "job_fit_interview_complete";
  evaluation: JobFitFinalEvaluation;
}

export type ServerMessage =
  | SessionStartedMessage
  | ProcessingMessage
  | ResponseTextMessage
  | ResponseAudioMessage
  | ErrorMessage
  | SessionEndedMessage
  | UserTranscriptMessage
  | InterviewStartedMessage
  | QuestionFeedbackMessage
  | InterviewCompleteMessage
  | InterviewProgressMessage
  | TechnicalInterviewStartedMessage
  | TechnicalProblemMessage
  | CodeFeedbackMessage
  | TechnicalProgressMessage
  | TechnicalInterviewCompleteMessage
  | VerbalQuestionMessage
  | VerbalQuestionFeedbackMessage
  | JobFitInterviewStartedMessage
  | JobFitProgressMessage
  | JobFitQuestionFeedbackMessage
  | JobFitInterviewCompleteMessage;

// ── Session Types ──

export interface VoiceChatSessionMeta {
  id: string;
  createdAt: Date;
  messageCount: number;
  /** If this is an interview session */
  interviewMode: boolean;
  jobPostingId?: string;
}

export interface InterviewScoringCriteria {
  title: string;
  roleLevel: string;
  industry: string;
  requiredSkills: string[];
  responsibilities: string[];
  requirements: string[];
}

export interface ConversationTurn {
  role: "system" | "assistant" | "user";
  content: string;
  createdAt: Date;
  metadata?: Record<string, unknown>;
}

// ── Interview Types ──

export type InterviewPhase =
  | "introduction"
  | "background"
  | "motivation"
  | "behavioral"
  | "closing";

export interface JobPosting {
  id: string;
  companyName: string;
  title: string;
  roleLevel: string; // e.g., "junior", "mid", "senior"
  industry: string;
  description: string;
  requiredSkills: string[];
  createdAt: Date;
  responsibilities?: string[];
  requirements?: string[];
}

export interface JobPostingSummary {
  id: string;
  companyName: string;
  title: string;
  roleLevel: string;
  industry: string;
}

export interface QuestionFeedback {
  strengths: string[];
  areasForImprovement: string[];
  suggestions: string;
  score: number; // 1-5 per-question mini score
}

export interface FinalEvaluation {
  scores: {
    background: number; // out of 25
    technical: number; // out of 25
    motivation: number; // out of 20
    communication: number; // out of 20
    professionalism: number; // out of 10
    total: number; // out of 100
  };
  hiringRecommendation: "strong_hire" | "hire" | "lean_hire" | "lean_no_hire" | "no_hire";
  overallStrengths: string[];
  overallImprovements: string[];
  advice: string;
  summary: string;
}

export interface InterviewQAPair {
  questionNumber: number;
  phase: InterviewPhase;
  question: string;
  answerTranscript: string;
  feedback: QuestionFeedback;
}

export interface InterviewState {
  startedAt: Date;
  jobPosting: JobPosting;
  systemInstruction: string;
  scoringCriteria: InterviewScoringCriteria;
  conversationHistory: ConversationTurn[];
  currentPhase: InterviewPhase;
  questionNumber: number;
  totalQuestions: number;
  qaPairs: InterviewQAPair[];
  isComplete: boolean;
  /** The AI's last question text (to pair with the user's next answer) */
  pendingQuestion: string | null;
}

/** Firestore document structure for stored interviews */
export interface InterviewRecord {
  sessionId: string;
  jobPostingId: string;
  userId?: string;
  startedAt: Date;
  completedAt?: Date;
  systemInstruction: string;
  scoringCriteria: InterviewScoringCriteria;
  conversationHistory: ConversationTurn[];
  qaPairs: InterviewQAPair[];
  evaluation?: FinalEvaluation;
  status: "in_progress" | "completed" | "abandoned";
}

// ── Technical Interview Types ──

export type TechnicalInterviewPhase =
  | "problem_presentation"
  | "coding"
  | "code_review"
  | "verbal_questions"
  | "completed";

export type CodingDifficulty = "easy" | "medium";

export type CodingProblemType = "bug_fix" | "small_feature" | "refactoring" | "performance";

export interface CodingProblem {
  title: string;
  description: string;
  difficulty: CodingDifficulty;
  type: CodingProblemType;
  language: string;
  starterCode: string;
  /** Expected time in minutes */
  expectedTime: number;
  /** Skills being assessed by this problem */
  skills: string[];
  /** Hints the AI can give if asked (not shown to candidate) */
  hints: string[];
}

export interface CodingProblemFeedback {
  correctness: number; // 1-5
  codeQuality: number; // 1-5
  logic: number; // 1-5
  strengths: string[];
  areasForImprovement: string[];
  suggestions: string;
}

export interface TechnicalQAPair {
  problemIndex: number;
  problem: CodingProblem;
  submittedCode: string;
  language: string;
  /** Transcript of the candidate's verbal explanation of their approach */
  explanationTranscript: string;
  feedback: CodingProblemFeedback;
}

// ── Verbal Technical Question Types ──

export interface VerbalTechnicalQuestion {
  question: string;
  topic: string;
  /** Key knowledge areas the question tests */
  expectedKnowledge: string[];
}

export interface VerbalQuestionFeedback {
  knowledge: number; // 1-5
  clarity: number; // 1-5
  depth: number; // 1-5
  strengths: string[];
  areasForImprovement: string[];
  suggestions: string;
}

export interface VerbalTechnicalQAPair {
  questionIndex: number;
  question: VerbalTechnicalQuestion;
  answerTranscript: string;
  feedback: VerbalQuestionFeedback;
}

export interface TechnicalFinalEvaluation {
  scores: {
    correctness: number; // out of 40
    codeQuality: number; // out of 25
    logic: number; // out of 25
    communication: number; // out of 10
    total: number; // out of 100
  };
  hiringRecommendation: "strong_hire" | "hire" | "lean_hire" | "lean_no_hire" | "no_hire";
  overallStrengths: string[];
  overallImprovements: string[];
  advice: string;
  summary: string;
}

export interface TechnicalInterviewState {
  startedAt: Date;
  jobPosting: JobPosting;
  systemInstruction: string;
  scoringCriteria: InterviewScoringCriteria;
  conversationHistory: ConversationTurn[];
  currentPhase: TechnicalInterviewPhase;
  currentProblemIndex: number;
  totalProblems: number;
  problems: CodingProblem[];
  qaPairs: TechnicalQAPair[];
  isComplete: boolean;
  /** Whether we're waiting for verbal explanation after code submission */
  awaitingExplanation: boolean;
  /** Stored submitted code before verbal explanation is received */
  pendingSubmission: { code: string; language: string } | null;
  /** Verbal technical questions for the interview */
  verbalQuestions: VerbalTechnicalQuestion[];
  totalVerbalQuestions: number;
  currentVerbalIndex: number;
  verbalQaPairs: VerbalTechnicalQAPair[];
  /** The verbal question that was asked and is awaiting an answer */
  pendingVerbalQuestion: string | null;
}

/** Firestore document structure for stored technical interviews */
export interface TechnicalInterviewRecord {
  sessionId: string;
  jobPostingId: string;
  userId?: string;
  startedAt: Date;
  completedAt?: Date;
  systemInstruction: string;
  scoringCriteria: InterviewScoringCriteria;
  conversationHistory: ConversationTurn[];
  qaPairs: TechnicalQAPair[];
  verbalQaPairs: VerbalTechnicalQAPair[];
  evaluation?: TechnicalFinalEvaluation;
  status: "in_progress" | "completed" | "abandoned";
}

// ── Job Fit Interview Types ──

export type JobFitQuestionCategory = "work_style" | "conflict_solving" | "motivation_values";

export interface JobFitQuestion {
  category: JobFitQuestionCategory;
  question: string;
  followUpPrompts: string[];
}

export interface JobFitQuestionFeedback {
  strengths: string[];
  areasForImprovement: string[];
  suggestions: string;
  score: number; // 1-5 per-question mini score
}

export interface JobFitQAPair {
  questionIndex: number;
  category: JobFitQuestionCategory;
  question: string;
  answerTranscript: string;
  feedback: JobFitQuestionFeedback;
}

export interface JobFitFinalEvaluation {
  scores: {
    workStyleAlignment: number; // out of 30
    conflictHandling: number; // out of 30
    motivationAlignment: number; // out of 25
    communicationPresence: number; // out of 15
    total: number; // out of 100
  };
  hiringRecommendation: "strong_hire" | "hire" | "lean_hire" | "lean_no_hire" | "no_hire";
  overallStrengths: string[];
  overallImprovements: string[];
  advice: string;
  summary: string;
}

export interface JobFitInterviewState {
  startedAt: Date;
  jobPosting: JobPosting;
  systemInstruction: string;
  scoringCriteria: InterviewScoringCriteria;
  conversationHistory: ConversationTurn[];
  questions: JobFitQuestion[];
  currentQuestionIndex: number;
  totalQuestions: number;
  qaPairs: JobFitQAPair[];
  isComplete: boolean;
  pendingQuestion: string | null;
}

/** Firestore document structure for stored job fit interviews */
export interface JobFitInterviewRecord {
  sessionId: string;
  jobPostingId: string;
  userId?: string;
  startedAt: Date;
  completedAt?: Date;
  systemInstruction: string;
  scoringCriteria: InterviewScoringCriteria;
  conversationHistory: ConversationTurn[];
  qaPairs: JobFitQAPair[];
  evaluation?: JobFitFinalEvaluation;
  status: "in_progress" | "completed" | "abandoned";
}

// ── Unified Hiring / Final Decision Types ──

export type FinalDecision = "offer_extended" | "conditional_offer" | "talent_pool" | "rejected";

export interface PhaseScoreBreakdown {
  raw: number; // original score (0-100)
  weighted: number; // after applying weight
  weight: number; // weight percentage
}

export interface FinalHiringDecision {
  decision: FinalDecision;
  overallScore: number; // 0-100

  scoreBreakdown: {
    resumeScore: PhaseScoreBreakdown;
    phase1Score: PhaseScoreBreakdown;
    phase2Score: PhaseScoreBreakdown;
    phase3Score: PhaseScoreBreakdown;
  };

  performanceSummary: {
    topStrengths: string[]; // top 5
    areasForImprovement: string[]; // top 5
    behavioralPatterns: string[];
    technicalCapability: string;
    culturalAlignment: string;
  };

  developmentRoadmap: {
    skillsToStrengthen: string[];
    interviewImprovements: string[];
    communicationImprovements: string[];
    careerPositioning: string[];
  };

  consistencyCheck: {
    resumeVsInterview: string;
    selfDescriptionVsPerformance: string;
    overallConsistency: "consistent" | "minor_gaps" | "significant_gaps";
  };

  summary: string;
}

/** Firestore document for unified hiring sessions */
export interface UnifiedHiringSession {
  id: string;
  userId: string;
  applicationId: string;
  jobPostingId: string;
  resumeScore: number;
  phase1Evaluation?: FinalEvaluation;
  phase2Evaluation?: TechnicalFinalEvaluation;
  phase3Evaluation?: JobFitFinalEvaluation;
  finalDecision?: FinalHiringDecision;
  startedAt: Date;
  completedAt?: Date;
  status: "in_progress" | "completed";
}
