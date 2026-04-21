import { db } from "../../../config/firebase.js";
import { geminiService } from "./gemini.service.js";
import { logger } from "../../../utils/logger.js";
import type {
  JobPosting,
  InterviewState,
  InterviewPhase,
  QuestionFeedback,
  FinalEvaluation,
  InterviewQAPair,
  InterviewRecord,
  InterviewScoringCriteria,
} from "../types/index.js";

const INTERVIEW_COLLECTION = "interviewSessions";

// ── Question counts per phase ──
type InterviewQuestionCounts = { background: number; motivation: number; behavioral: number };

const PHASE_QUESTION_COUNTS: Record<string, InterviewQuestionCounts> = {
  junior: { background: 1, motivation: 0, behavioral: 1 },
  mid: { background: 1, motivation: 0, behavioral: 1 },
  senior: { background: 1, motivation: 0, behavioral: 1 },
};

function getQuestionCounts(roleLevel: string): InterviewQuestionCounts {
  return PHASE_QUESTION_COUNTS[roleLevel.toLowerCase()] ?? PHASE_QUESTION_COUNTS.mid!;
}

function getTotalQuestions(roleLevel: string): number {
  const counts = getQuestionCounts(roleLevel);
  return counts.background + counts.motivation + counts.behavioral;
}

function buildScoringCriteria(job: JobPosting): InterviewScoringCriteria {
  return {
    title: job.title,
    roleLevel: job.roleLevel,
    industry: job.industry,
    requiredSkills: job.requiredSkills,
    responsibilities: job.responsibilities ?? [],
    requirements: job.requirements ?? [],
  };
}

function formatScoringCriteria(criteria: InterviewScoringCriteria): string {
  return [
    `Role level: ${criteria.roleLevel}`,
    `Industry: ${criteria.industry}`,
    `Required skills: ${criteria.requiredSkills.join(", ") || "N/A"}`,
    `Responsibilities: ${criteria.responsibilities.join(" | ") || "N/A"}`,
    `Requirements: ${criteria.requirements.join(" | ") || "N/A"}`,
  ].join("\n");
}

// ── System Instruction Builder ──

export function buildInterviewSystemInstruction(job: JobPosting): string {
  const counts = getQuestionCounts(job.roleLevel);
  const total = counts.background + counts.motivation + counts.behavioral;
  const difficultyMap: Record<string, string> = {
    junior: "Keep questions accessible and foundational. Be encouraging and supportive.",
    mid: "Ask moderately challenging questions. Expect solid reasoning and some depth.",
    senior:
      "Ask in-depth, challenging questions. Expect strong leadership examples, architectural thinking, and strategic reasoning.",
  };
  const difficulty = difficultyMap[job.roleLevel.toLowerCase()] ?? difficultyMap.mid;

  return `You are a professional interviewer conducting a structured mock interview for the following position:

**Position:** ${job.title}
**Company:** ${job.companyName}
**Industry:** ${job.industry}
**Level:** ${job.roleLevel}
**Description:** ${job.description}
**Required Skills:** ${job.requiredSkills.join(", ")}

## Interview Structure
You will conduct exactly ${total} questions across 2 phases. Ask ONE question at a time and wait for the candidate's response before proceeding.

### Phase 1: Background (${counts.background} question${counts.background > 1 ? "s" : ""})
Ask about the candidate's relevant experience, education, and background as it relates to the role.

### Phase 2: Behavioral (${counts.behavioral} question${counts.behavioral > 1 ? "s" : ""})
Ask behavioral/situational questions using the STAR method format. Focus on skills relevant to: ${job.requiredSkills.join(", ")}.

## Difficulty Level
${difficulty}

## Rules
1. Start with a warm, professional greeting. Introduce yourself as the interviewer and briefly describe the role. Then ask your first Background question.
2. Ask ONE question at a time. Never ask multiple questions in a single turn.
3. After the candidate answers, provide a brief (1-2 sentence) transitional comment that is encouraging before asking the next question. Do NOT provide detailed feedback during the interview.
4. Naturally transition between phases with a brief comment (e.g., "Great, now I'd like to move on to a behavioral question...").
5. After the candidate answers the LAST question (question ${total}), provide a warm closing statement thanking them for the interview. End your final message with the EXACT marker: [INTERVIEW_COMPLETE]
6. Keep your speaking style professional but warm. Speak naturally as you would in a real interview.
7. If the candidate's answer is unclear, you may ask a brief follow-up clarification, but this does NOT count as one of the ${total} questions.
8. NEVER break character. You are the interviewer, not an AI assistant.
9. Prefix each question with its number and phase, e.g., "Question 1 (Background):" — this helps with tracking.`;
}

// ── Feedback Extraction ──

const FEEDBACK_PROMPT = `You are an expert interview evaluator. Analyze the following interview question and candidate answer, then provide structured feedback.

Job Context:
- Position: {title} at {companyName}
- Level: {roleLevel}
- Industry: {industry}
- Responsibilities: {responsibilities}
- Requirements: {requirements}
- Job-specific scoring criteria:
{scoringCriteria}

Question (Phase: {phase}, #{questionNumber}):
{question}

Candidate's Answer:
{answer}

Respond with ONLY valid JSON in this exact format (no markdown, no code fences):
{
  "strengths": ["strength 1", "strength 2"],
  "areasForImprovement": ["area 1", "area 2"],
  "suggestions": "A brief actionable suggestion for improvement",
  "score": 3
}

Score Guidelines (1-5):
1 = Poor: Irrelevant, no substance, or completely off-topic
2 = Below Average: Vague, lacks specifics, partially relevant
3 = Average: Adequate answer with some specifics but could be stronger
4 = Good: Clear, relevant, well-structured with good examples
5 = Excellent: Outstanding answer with compelling specifics, great structure`;

/**
 * Evaluate a single Q&A pair and return structured feedback.
 */
async function evaluateAnswer(
  job: JobPosting,
  phase: InterviewPhase,
  questionNumber: number,
  question: string,
  answer: string
): Promise<QuestionFeedback> {
  const prompt = FEEDBACK_PROMPT.replace("{title}", job.title)
    .replace("{companyName}", job.companyName)
    .replace("{roleLevel}", job.roleLevel)
    .replace("{industry}", job.industry)
    .replace("{responsibilities}", job.responsibilities?.join(", ") || "N/A")
    .replace("{requirements}", job.requirements?.join(", ") || "N/A")
    .replace("{scoringCriteria}", formatScoringCriteria(buildScoringCriteria(job)))
    .replace("{phase}", phase)
    .replace("{questionNumber}", String(questionNumber))
    .replace("{question}", question)
    .replace("{answer}", answer);

  try {
    const response = await geminiService.generateContent(prompt);
    // Strip potential markdown code fences
    const cleaned = response.replace(/```json\s*|```\s*/g, "").trim();
    const parsed = JSON.parse(cleaned) as QuestionFeedback;

    // Validate score range
    parsed.score = Math.max(1, Math.min(5, Math.round(parsed.score)));
    return parsed;
  } catch (error) {
    logger.error(`Failed to evaluate answer for Q${questionNumber}:`, error);
    return {
      strengths: ["Answer was provided"],
      areasForImprovement: ["Could not evaluate in detail"],
      suggestions: "Try to provide more specific examples in your answers.",
      score: 3,
    };
  }
}

// ── Final Evaluation ──

const EVALUATION_PROMPT = `You are an expert interview evaluator. Based on the complete interview transcript below, provide a final structured evaluation.

Job Context:
- Position: {title} at {companyName}
- Level: {roleLevel}
- Industry: {industry}
- Required Skills: {requiredSkills}
- Responsibilities: {responsibilities}
- Requirements: {requirements}
- Job-specific scoring criteria:
{scoringCriteria}

## Interview Transcript:
{transcript}

## Per-Question Scores:
{questionScores}

Provide a final evaluation as ONLY valid JSON (no markdown, no code fences):
{
  "scores": {
    "background": <0-25>,
    "technical": <0-25>,
    "motivation": <0-20>,
    "communication": <0-20>,
    "professionalism": <0-10>,
    "total": <sum of above, 0-100>
  },
  "hiringRecommendation": "<one of: strong_hire, hire, lean_hire, lean_no_hire, no_hire>",
  "overallStrengths": ["strength 1", "strength 2", "strength 3"],
  "overallImprovements": ["improvement 1", "improvement 2"],
  "advice": "Detailed actionable advice paragraph for the candidate",
  "summary": "2-3 sentence overall summary of the interview performance"
}

Scoring Guidelines:
- background (0-25): Relevance and depth of experience, education alignment
- technical (0-25): Technical knowledge, problem-solving ability, skill demonstration
- motivation (0-20): Genuine interest, career alignment, company/role understanding
- communication (0-20): Clarity, structure (STAR method), articulation, confidence
- professionalism (0-10): Composure, appropriate tone, interview etiquette
- Ensure total equals the sum of all category scores`;

/**
 * Generate the final 100-point evaluation from the full interview transcript.
 */
async function generateFinalEvaluation(
  job: JobPosting,
  qaPairs: InterviewQAPair[]
): Promise<FinalEvaluation> {
  const transcript = qaPairs
    .map(
      (qa) =>
        `### Question ${qa.questionNumber} (${qa.phase}):\n${qa.question}\n\n**Candidate Answer:**\n${qa.answerTranscript}`
    )
    .join("\n\n---\n\n");

  const questionScores = qaPairs
    .map((qa) => `Q${qa.questionNumber} (${qa.phase}): ${qa.feedback.score}/5`)
    .join("\n");

  const prompt = EVALUATION_PROMPT.replace("{title}", job.title)
    .replace("{companyName}", job.companyName)
    .replace("{roleLevel}", job.roleLevel)
    .replace("{industry}", job.industry)
    .replace("{requiredSkills}", job.requiredSkills.join(", "))
    .replace("{responsibilities}", job.responsibilities?.join(", ") || "N/A")
    .replace("{requirements}", job.requirements?.join(", ") || "N/A")
    .replace("{scoringCriteria}", formatScoringCriteria(buildScoringCriteria(job)))
    .replace("{transcript}", transcript)
    .replace("{questionScores}", questionScores);

  try {
    const response = await geminiService.generateContent(prompt);
    const cleaned = response.replace(/```json\s*|```\s*/g, "").trim();
    const parsed = JSON.parse(cleaned) as FinalEvaluation;

    // Validate score bounds
    parsed.scores.background = Math.max(0, Math.min(25, Math.round(parsed.scores.background)));
    parsed.scores.technical = Math.max(0, Math.min(25, Math.round(parsed.scores.technical)));
    parsed.scores.motivation = Math.max(0, Math.min(20, Math.round(parsed.scores.motivation)));
    parsed.scores.communication = Math.max(
      0,
      Math.min(20, Math.round(parsed.scores.communication))
    );
    parsed.scores.professionalism = Math.max(
      0,
      Math.min(10, Math.round(parsed.scores.professionalism))
    );
    parsed.scores.total =
      parsed.scores.background +
      parsed.scores.technical +
      parsed.scores.motivation +
      parsed.scores.communication +
      parsed.scores.professionalism;

    return parsed;
  } catch (error) {
    logger.error("Failed to generate final evaluation:", error);
    return {
      scores: {
        background: 0,
        technical: 0,
        motivation: 0,
        communication: 0,
        professionalism: 0,
        total: 0,
      },
      hiringRecommendation: "lean_no_hire",
      overallStrengths: ["Interview was completed"],
      overallImprovements: ["Evaluation could not be generated"],
      advice: "Please try the interview again for a proper evaluation.",
      summary: "The evaluation could not be generated due to a processing error.",
    };
  }
}

// ── Interview State Management ──

class InterviewService {
  /**
   * Create the initial interview state for a job posting.
   */
  createInterviewState(job: JobPosting): InterviewState {
    return {
      startedAt: new Date(),
      jobPosting: job,
      systemInstruction: "",
      scoringCriteria: buildScoringCriteria(job),
      conversationHistory: [],
      currentPhase: "introduction",
      questionNumber: 0,
      totalQuestions: getTotalQuestions(job.roleLevel),
      qaPairs: [],
      isComplete: false,
      pendingQuestion: null,
    };
  }

  /**
   * Get the system instruction for the given job posting.
   */
  getSystemInstruction(job: JobPosting): string {
    return buildInterviewSystemInstruction(job);
  }

  /**
   * Parse the AI's response to extract the current question and detect completion.
   * Returns the extracted question text and whether the interview is complete.
   */
  parseInterviewResponse(responseText: string): {
    isComplete: boolean;
    cleanedText: string;
    extractedQuestion: string | null;
    detectedPhase: InterviewPhase | null;
  } {
    const isComplete = responseText.includes("[INTERVIEW_COMPLETE]");
    const cleanedText = responseText.replace("[INTERVIEW_COMPLETE]", "").trim();

    // Try to extract the question from the response
    // Look for patterns like "Question 3 (Behavioral):" or numbered questions
    const questionMatch = cleanedText.match(
      /(?:Question\s+(\d+)\s*\((\w+)\)\s*:\s*)(.*?)(?:\n|$)/i
    );

    let extractedQuestion: string | null = null;
    let detectedPhase: InterviewPhase | null = null;

    if (questionMatch) {
      extractedQuestion = questionMatch[3]?.trim() ?? null;
      const phaseStr = questionMatch[2]?.toLowerCase();
      if (phaseStr && ["background", "motivation", "behavioral"].includes(phaseStr)) {
        detectedPhase = phaseStr as InterviewPhase;
      }
    } else if (!isComplete) {
      // If no explicit marker, the last sentence with a "?" is likely the question
      const sentences = cleanedText.split(/(?<=[.!?])\s+/);
      const questionSentence = sentences.reverse().find((s) => s.includes("?"));
      if (questionSentence) {
        extractedQuestion = questionSentence.trim();
      }
    }

    return { isComplete, cleanedText, extractedQuestion, detectedPhase };
  }

  /**
   * Process a user's answer: evaluate it and update interview state.
   */
  async processAnswer(
    state: InterviewState,
    answerTranscript: string
  ): Promise<{
    feedback: QuestionFeedback;
    qaPair: InterviewQAPair;
  }> {
    const question = state.pendingQuestion || "Unknown question";
    state.questionNumber += 1;

    const feedback = await evaluateAnswer(
      state.jobPosting,
      state.currentPhase,
      state.questionNumber,
      question,
      answerTranscript
    );

    const qaPair: InterviewQAPair = {
      questionNumber: state.questionNumber,
      phase: state.currentPhase,
      question,
      answerTranscript,
      feedback,
    };

    state.qaPairs.push(qaPair);
    return { feedback, qaPair };
  }

  /**
   * Update the interview state after parsing the AI's response.
   */
  updateStateFromResponse(
    state: InterviewState,
    parsed: ReturnType<typeof this.parseInterviewResponse>
  ): void {
    if (parsed.isComplete) {
      state.isComplete = true;
      state.currentPhase = "closing";
      state.pendingQuestion = null;
    } else {
      if (parsed.detectedPhase) {
        state.currentPhase = parsed.detectedPhase;
      }
      state.pendingQuestion = parsed.extractedQuestion;
    }
  }

  /**
   * Generate the final evaluation for a completed interview.
   */
  async generateEvaluation(state: InterviewState): Promise<FinalEvaluation> {
    return generateFinalEvaluation(state.jobPosting, state.qaPairs);
  }

  /**
   * Save the interview record to Firestore.
   */
  async saveInterviewRecord(
    sessionId: string,
    state: InterviewState,
    evaluation?: FinalEvaluation
  ): Promise<string> {
    const record: InterviewRecord = {
      sessionId,
      jobPostingId: state.jobPosting.id,
      startedAt: state.startedAt,
      completedAt: evaluation ? new Date() : undefined,
      systemInstruction: state.systemInstruction,
      scoringCriteria: state.scoringCriteria,
      conversationHistory: state.conversationHistory,
      qaPairs: state.qaPairs,
      evaluation,
      status: evaluation ? "completed" : "in_progress",
    };

    try {
      const docRef = await db.collection(INTERVIEW_COLLECTION).add({
        ...record,
        startedAt: record.startedAt,
        completedAt: record.completedAt ?? null,
        evaluation: record.evaluation ?? null,
      });
      logger.info(`Interview record saved: ${docRef.id}`);
      return docRef.id;
    } catch (error) {
      logger.error("Failed to save interview record:", error);
      throw error;
    }
  }

  /**
   * Fetch a stored interview record from Firestore.
   */
  async getInterviewRecord(recordId: string): Promise<InterviewRecord | null> {
    try {
      const doc = await db.collection(INTERVIEW_COLLECTION).doc(recordId).get();
      if (!doc.exists) return null;
      return { ...doc.data(), sessionId: doc.data()?.sessionId } as InterviewRecord;
    } catch (error) {
      logger.error(`Failed to fetch interview record ${recordId}:`, error);
      throw error;
    }
  }
}

export const interviewService = new InterviewService();
