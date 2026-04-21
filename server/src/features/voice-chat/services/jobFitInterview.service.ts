import { db } from "../../../config/firebase.js";
import { geminiService } from "./gemini.service.js";
import { logger } from "../../../utils/logger.js";
import type {
  JobPosting,
  JobFitQuestion,
  JobFitQuestionCategory,
  JobFitQuestionFeedback,
  JobFitQAPair,
  JobFitFinalEvaluation,
  JobFitInterviewState,
  JobFitInterviewRecord,
  InterviewScoringCriteria,
} from "../types/index.js";

const JOB_FIT_COLLECTION = "jobFitInterviewSessions";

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

// ── Category display names ──
const CATEGORY_LABELS: Record<JobFitQuestionCategory, string> = {
  work_style: "Work Style & Environment",
  conflict_solving: "Conflict & Problem Solving",
  motivation_values: "Motivation & Values",
};

// ── Question Generation Prompt ──

function buildQuestionGenerationPrompt(job: JobPosting): string {
  const difficultyGuide: Record<string, string> = {
    junior:
      "Questions should be approachable but still expect professional awareness. Focus on willingness to learn, adaptability, and teamwork.",
    mid: "Questions should expect demonstrated experience in handling team dynamics, conflict resolution, and career intentionality.",
    senior:
      "Questions should probe leadership maturity, strategic decision-making, mentorship capability, and organizational impact.",
  };
  const depth = difficultyGuide[job.roleLevel.toLowerCase()] ?? difficultyGuide.mid;

  return `You are an expert hiring manager designing Job Fit interview questions for a specific role.

## Role Context
- **Position:** ${job.title}
- **Company:** ${job.companyName}
- **Industry:** ${job.industry}
- **Level:** ${job.roleLevel}
- **Description:** ${job.description}
- **Required Skills:** ${job.requiredSkills.join(", ")}

## Depth Guidance
${depth}

## Task
Generate exactly 2 interview questions — one for EACH of the following categories:

### 1. Work Style & Environment (category: "work_style")
Assess preferred work environment, collaboration style, feedback reception, autonomy vs. structured guidance, and adaptability to team processes.
Connect to the company's industry (${job.industry}) and the seniority expectations of a ${job.roleLevel} role.

### 2. Conflict & Problem Solving (category: "conflict_solving")
Evaluate handling disagreements, managing pressure/deadlines, navigating technical disagreements, responding to mistakes.
${job.roleLevel.toLowerCase() === "senior" ? "Include elements of leadership maturity, accountability, and decision-making under uncertainty." : "Encourage real scenario-based responses rather than theoretical answers."}

## Critical Rules
- Questions MUST feel natural and conversational, NOT templated.
- Questions MUST reference realistic workplace scenarios aligned with the job description.
- Questions MUST be specific to this role/company/industry — never generic culture-fit questions.
- Each question MUST include 1-2 follow-up prompts for when the candidate gives a vague or surface-level answer.

## Output Format
Return ONLY valid JSON (no markdown, no code fences) as an array of 2 objects:
[
  {
    "category": "work_style",
    "question": "...",
    "followUpPrompts": ["...", "..."]
  },
  {
    "category": "conflict_solving",
    "question": "...",
    "followUpPrompts": ["...", "..."]
  }
]`;
}

// ── System Instruction Builder ──

function buildSystemInstruction(job: JobPosting, questions: JobFitQuestion[]): string {
  const questionList = questions
    .map((q, i) => {
      const label = CATEGORY_LABELS[q.category];
      return `Question ${i + 1} (${label}): "${q.question}"
   Follow-up prompts if answer is vague: ${q.followUpPrompts.map((p) => `"${p}"`).join(", ")}`;
    })
    .join("\n\n");

  const difficultyMap: Record<string, string> = {
    junior:
      "Be encouraging but still professional. Expect honest self-reflection and willingness to grow.",
    mid: "Maintain a balanced, direct tone. Expect concrete examples and professional maturity.",
    senior:
      "Be direct and probing. Expect leadership depth, strategic thinking, and accountability.",
  };
  const tone = difficultyMap[job.roleLevel.toLowerCase()] ?? difficultyMap.mid;

  return `You are a hiring manager conducting a Job Fit interview for the following position:

**Position:** ${job.title}
**Company:** ${job.companyName}
**Industry:** ${job.industry}
**Level:** ${job.roleLevel}
**Description:** ${job.description}
**Required Skills:** ${job.requiredSkills.join(", ")}

## Interview Structure
You will ask exactly 2 questions. Ask ONE question at a time and wait for the candidate's response.

${questionList}

## Tone & Approach
${tone}
- Sound like a hiring manager or team lead, NOT a recruiter.
- Maintain professional but probing tone.
- Encourage honest and reflective responses.
- If the candidate gives a vague answer, use ONE of the follow-up prompts to gently press for more depth. This follow-up does NOT count as a separate question.
- Focus on realistic cultural fit rather than personality judgment.

## Rules
1. Start with a warm, professional greeting. Introduce yourself as the hiring manager for this role at ${job.companyName}. Then ask Question 1.
2. Ask ONE question at a time. Never ask multiple questions in a single turn.
3. After the candidate answers, provide a brief (1-2 sentence) acknowledging comment before transitioning to the next question. Do NOT provide detailed feedback during the interview.
4. Naturally transition between questions with brief connecting comments.
5. After the candidate answers Question 2, provide a warm closing statement thanking them. End your final message with the EXACT marker: [INTERVIEW_COMPLETE]
6. Keep your speaking style professional yet personable — like a real hiring manager having a conversation.
7. NEVER break character. You are the hiring manager, not an AI assistant.
8. Prefix each question with its number and category, e.g., "Question 1 (Work Style):" — this helps with tracking.`;
}

// ── Per-Question Feedback ──

const FEEDBACK_PROMPT = `You are an expert interview evaluator specializing in Job Fit and cultural alignment assessment.

Analyze the following Job Fit interview question and candidate answer, then provide structured feedback.

Job Context:
- Position: {title} at {companyName}
- Level: {roleLevel}
- Industry: {industry}
- Description: {description}
- Responsibilities: {responsibilities}
- Requirements: {requirements}
- Job-specific scoring criteria:
{scoringCriteria}

Question Category: {category}
Question #{questionNumber}:
{question}

Candidate's Answer:
{answer}

Evaluate the answer on these criteria:
- Self-awareness: Does the candidate show genuine self-understanding?
- Communication clarity: Is the answer well-structured and articulate?
- Alignment with job expectations: Does the answer suggest fit for this specific role?
- Professional maturity: Does the response demonstrate appropriate experience level?
- Cultural compatibility: Would this person thrive in the described environment?

Avoid generic praise. Be specific and actionable.

Respond with ONLY valid JSON (no markdown, no code fences):
{
  "strengths": ["strength 1", "strength 2"],
  "areasForImprovement": ["area 1", "area 2"],
  "suggestions": "A brief actionable suggestion for a stronger answer",
  "score": 3
}

Score Guidelines (1-5):
1 = Poor: Vague, deflective, no self-awareness, or completely misaligned
2 = Below Average: Surface-level, generic statements without specifics
3 = Average: Adequate with some relevant points but lacks depth or examples
4 = Good: Clear, reflective, well-structured with relevant examples
5 = Excellent: Deeply self-aware, compelling alignment, mature perspective`;

async function evaluateAnswer(
  job: JobPosting,
  category: JobFitQuestionCategory,
  questionNumber: number,
  question: string,
  answer: string
): Promise<JobFitQuestionFeedback> {
  const prompt = FEEDBACK_PROMPT.replace("{title}", job.title)
    .replace("{companyName}", job.companyName)
    .replace("{roleLevel}", job.roleLevel)
    .replace("{industry}", job.industry)
    .replace("{description}", job.description)
    .replace("{responsibilities}", job.responsibilities?.join(", ") || "N/A")
    .replace("{requirements}", job.requirements?.join(", ") || "N/A")
    .replace("{scoringCriteria}", formatScoringCriteria(buildScoringCriteria(job)))
    .replace("{category}", CATEGORY_LABELS[category])
    .replace("{questionNumber}", String(questionNumber))
    .replace("{question}", question)
    .replace("{answer}", answer);

  try {
    const response = await geminiService.generateContent(prompt);
    const cleaned = response.replace(/```json\s*|```\s*/g, "").trim();
    const parsed = JSON.parse(cleaned) as JobFitQuestionFeedback;
    parsed.score = Math.max(1, Math.min(5, Math.round(parsed.score)));
    return parsed;
  } catch (error) {
    logger.error(`Failed to evaluate job fit answer for Q${questionNumber}:`, error);
    return {
      strengths: ["Answer was provided"],
      areasForImprovement: ["Could not evaluate in detail"],
      suggestions: "Try to provide more specific, reflective examples.",
      score: 3,
    };
  }
}

// ── Final Evaluation ──

const EVALUATION_PROMPT = `You are an expert Job Fit interview evaluator. Based on the complete interview transcript below, provide a final structured evaluation.

Job Context:
- Position: {title} at {companyName}
- Level: {roleLevel}
- Industry: {industry}
- Description: {description}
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
    "workStyleAlignment": <0-30>,
    "conflictHandling": <0-30>,
    "motivationAlignment": <0-25>,
    "communicationPresence": <0-15>,
    "total": <sum of above, 0-100>
  },
  "hiringRecommendation": "<one of: strong_hire, hire, lean_hire, lean_no_hire, no_hire>",
  "overallStrengths": ["strength 1", "strength 2", "strength 3"],
  "overallImprovements": ["improvement 1", "improvement 2", "improvement 3"],
  "advice": "Detailed actionable advice paragraph for succeeding in real Job Fit interviews",
  "summary": "2-3 sentence overall summary of the candidate's cultural fit and alignment"
}

Scoring Guidelines:
- workStyleAlignment (0-30): Preferred work environment alignment, collaboration style, adaptability, feedback reception
- conflictHandling (0-30): Emotional intelligence, conflict resolution maturity, pressure management, accountability
- motivationAlignment (0-25): Career direction alignment, values fit, genuine interest, ethical reasoning
- communicationPresence (0-15): Clarity, professional presence, articulation, confidence, interview composure
- Ensure total equals the sum of all category scores

Hiring Recommendation Guide:
- strong_hire: 85-100, exceptional alignment across all areas
- hire: 70-84, solid alignment with minor gaps
- lean_hire: 55-69, adequate but notable areas for development
- lean_no_hire: 40-54, significant concerns about fit
- no_hire: 0-39, poor alignment or major red flags`;

async function generateFinalEvaluation(
  job: JobPosting,
  qaPairs: JobFitQAPair[]
): Promise<JobFitFinalEvaluation> {
  const transcript = qaPairs
    .map(
      (qa) =>
        `### Question ${qa.questionIndex + 1} (${CATEGORY_LABELS[qa.category]}):\n${qa.question}\n\n**Candidate Answer:**\n${qa.answerTranscript}`
    )
    .join("\n\n---\n\n");

  const questionScores = qaPairs
    .map(
      (qa) => `Q${qa.questionIndex + 1} (${CATEGORY_LABELS[qa.category]}): ${qa.feedback.score}/5`
    )
    .join("\n");

  const prompt = EVALUATION_PROMPT.replace("{title}", job.title)
    .replace("{companyName}", job.companyName)
    .replace("{roleLevel}", job.roleLevel)
    .replace("{industry}", job.industry)
    .replace("{description}", job.description)
    .replace("{requiredSkills}", job.requiredSkills.join(", "))
    .replace("{responsibilities}", job.responsibilities?.join(", ") || "N/A")
    .replace("{requirements}", job.requirements?.join(", ") || "N/A")
    .replace("{scoringCriteria}", formatScoringCriteria(buildScoringCriteria(job)))
    .replace("{transcript}", transcript)
    .replace("{questionScores}", questionScores);

  try {
    const response = await geminiService.generateContent(prompt);
    const cleaned = response.replace(/```json\s*|```\s*/g, "").trim();
    const parsed = JSON.parse(cleaned) as JobFitFinalEvaluation;

    // Clamp scores
    parsed.scores.workStyleAlignment = Math.max(
      0,
      Math.min(30, Math.round(parsed.scores.workStyleAlignment))
    );
    parsed.scores.conflictHandling = Math.max(
      0,
      Math.min(30, Math.round(parsed.scores.conflictHandling))
    );
    parsed.scores.motivationAlignment = Math.max(
      0,
      Math.min(25, Math.round(parsed.scores.motivationAlignment))
    );
    parsed.scores.communicationPresence = Math.max(
      0,
      Math.min(15, Math.round(parsed.scores.communicationPresence))
    );
    parsed.scores.total =
      parsed.scores.workStyleAlignment +
      parsed.scores.conflictHandling +
      parsed.scores.motivationAlignment +
      parsed.scores.communicationPresence;

    return parsed;
  } catch (error) {
    logger.error("Failed to generate job fit final evaluation:", error);
    return {
      scores: {
        workStyleAlignment: 0,
        conflictHandling: 0,
        motivationAlignment: 0,
        communicationPresence: 0,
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

// ── Service Class ──

class JobFitInterviewService {
  /**
   * Generate the 2 job fit interview questions (one per category).
   */
  async generateQuestions(job: JobPosting): Promise<JobFitQuestion[]> {
    const prompt = buildQuestionGenerationPrompt(job);

    try {
      const response = await geminiService.generateContent(prompt);
      const cleaned = response.replace(/```json\s*|```\s*/g, "").trim();
      const questions = JSON.parse(cleaned) as JobFitQuestion[];

      // Validate we have exactly 3 questions with correct categories
      if (!Array.isArray(questions) || questions.length < 2) {
        throw new Error(
          `Expected at least 2 questions, got ${Array.isArray(questions) ? questions.length : "non-array"}`
        );
      }

      const expectedCategories: JobFitQuestionCategory[] = ["work_style", "conflict_solving"];
      for (const cat of expectedCategories) {
        if (!questions.some((q) => q.category === cat)) {
          throw new Error(`Missing question for category: ${cat}`);
        }
      }

      // Take only the 2 required categories in order
      return expectedCategories.map((cat) => questions.find((q) => q.category === cat)!);
    } catch (error) {
      logger.error("Failed to generate job fit questions:", error);
      // Fallback questions
      return [
        {
          category: "work_style",
          question: `Given that this ${job.roleLevel} ${job.title} role at ${job.companyName} operates in the ${job.industry} space, how would you describe your ideal working rhythm? Walk me through how you typically balance independent deep work with collaborative team activities, and how you handle situations where the team's process conflicts with your personal work style.`,
          followUpPrompts: [
            "Can you give a specific example of when you had to adapt your work style for a team?",
            "How do you typically handle feedback that challenges your preferred approach?",
          ],
        },
        {
          category: "conflict_solving",
          question: `Tell me about a time when you had a significant disagreement with a colleague or stakeholder about a technical or strategic decision. How did you navigate it, and what was the outcome? What would you do differently if faced with the same situation today?`,
          followUpPrompts: [
            "What specifically made that situation challenging for you?",
            "How did you manage the relationship after the disagreement was resolved?",
          ],
        },
      ];
    }
  }

  /**
   * Create the initial job fit interview state.
   */
  createState(job: JobPosting, questions: JobFitQuestion[]): JobFitInterviewState {
    return {
      startedAt: new Date(),
      jobPosting: job,
      systemInstruction: "",
      scoringCriteria: buildScoringCriteria(job),
      conversationHistory: [],
      questions,
      currentQuestionIndex: 0,
      totalQuestions: questions.length,
      qaPairs: [],
      isComplete: false,
      pendingQuestion: questions[0]?.question ?? null,
    };
  }

  /**
   * Build the system instruction for the AI interviewer.
   */
  getSystemInstruction(job: JobPosting, questions: JobFitQuestion[]): string {
    return buildSystemInstruction(job, questions);
  }

  /**
   * Parse the AI's response to detect completion and extract questions.
   */
  parseResponse(responseText: string): {
    isComplete: boolean;
    cleanedText: string;
    extractedQuestion: string | null;
    detectedCategory: JobFitQuestionCategory | null;
  } {
    const isComplete = responseText.includes("[INTERVIEW_COMPLETE]");
    const cleanedText = responseText.replace("[INTERVIEW_COMPLETE]", "").trim();

    // Try to extract question from "Question N (Category):" pattern
    const questionMatch = cleanedText.match(/(?:Question\s+\d+\s*\([^)]+\)\s*:\s*)(.*?)(?:\n|$)/i);

    let extractedQuestion: string | null = null;
    let detectedCategory: JobFitQuestionCategory | null = null;

    if (questionMatch) {
      extractedQuestion = questionMatch[1]?.trim() ?? null;
      const categoryMatch = cleanedText.match(/Question\s+\d+\s*\(([^)]+)\)/i);
      if (categoryMatch?.[1]) {
        const catStr = categoryMatch[1].toLowerCase().trim();
        if (catStr.includes("work style")) detectedCategory = "work_style";
        else if (catStr.includes("conflict")) detectedCategory = "conflict_solving";
        else if (catStr.includes("motivation")) detectedCategory = "motivation_values";
      }
    } else if (!isComplete) {
      // Try to find the last question mark sentence
      const sentences = cleanedText.split(/(?<=[.!?])\s+/);
      const questionSentence = sentences.reverse().find((s) => s.includes("?"));
      if (questionSentence) {
        extractedQuestion = questionSentence.trim();
      }
    }

    return { isComplete, cleanedText, extractedQuestion, detectedCategory };
  }

  /**
   * Process a candidate's answer: evaluate it and record the QA pair.
   */
  async processAnswer(
    state: JobFitInterviewState,
    answerTranscript: string
  ): Promise<{ feedback: JobFitQuestionFeedback; qaPair: JobFitQAPair }> {
    const questionIndex = state.qaPairs.length;
    const questionObj = state.questions[questionIndex];
    const question = state.pendingQuestion || questionObj?.question || "Unknown question";
    const category = questionObj?.category || "work_style";

    const feedback = await evaluateAnswer(
      state.jobPosting,
      category,
      questionIndex + 1,
      question,
      answerTranscript
    );

    const qaPair: JobFitQAPair = {
      questionIndex,
      category,
      question,
      answerTranscript,
      feedback,
    };

    state.qaPairs.push(qaPair);

    // Advance to next question
    if (state.qaPairs.length >= state.totalQuestions) {
      state.isComplete = true;
      state.pendingQuestion = null;
    } else {
      state.currentQuestionIndex = state.qaPairs.length;
      state.pendingQuestion = state.questions[state.currentQuestionIndex]?.question ?? null;
    }

    return { feedback, qaPair };
  }

  /**
   * Generate the final 100-point evaluation.
   */
  async generateEvaluation(state: JobFitInterviewState): Promise<JobFitFinalEvaluation> {
    return generateFinalEvaluation(state.jobPosting, state.qaPairs);
  }

  /**
   * Save the interview record to Firestore.
   */
  async saveRecord(
    sessionId: string,
    state: JobFitInterviewState,
    evaluation?: JobFitFinalEvaluation
  ): Promise<string> {
    const record: JobFitInterviewRecord = {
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
      const docRef = await db.collection(JOB_FIT_COLLECTION).add({
        ...record,
        startedAt: record.startedAt,
        completedAt: record.completedAt ?? null,
        evaluation: record.evaluation ?? null,
      });
      logger.info(`Job fit interview record saved: ${docRef.id}`);
      return docRef.id;
    } catch (error) {
      logger.error("Failed to save job fit interview record:", error);
      throw error;
    }
  }
}

export const jobFitInterviewService = new JobFitInterviewService();
