import { db } from "../../../config/firebase.js";
import { geminiService } from "./gemini.service.js";
import { logger } from "../../../utils/logger.js";
import type {
  JobPosting,
  CodingProblem,
  CodingProblemFeedback,
  TechnicalQAPair,
  TechnicalFinalEvaluation,
  TechnicalInterviewState,
  TechnicalInterviewRecord,
  VerbalTechnicalQuestion,
  VerbalQuestionFeedback,
  VerbalTechnicalQAPair,
  InterviewScoringCriteria,
} from "../types/index.js";

const TECHNICAL_INTERVIEW_COLLECTION = "technicalInterviewSessions";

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

// ── Random Question Distribution ──
// Max 3 total questions. Coding count is random (1-3).
// If coding < 3, add 1 verbal technical question; if coding === 3, no verbal.
function getQuestionDistribution(_roleLevel: string): { coding: number; verbal: number } {
  const coding = Math.floor(Math.random() * 3) + 1; // 1, 2, or 3
  const verbal = coding < 3 ? 1 : 0;
  return { coding, verbal };
}

// ── Problem Generation Prompt ──

function buildProblemGenerationPrompt(
  job: JobPosting,
  problemIndex: number,
  totalProblems: number
): string {
  const level = job.roleLevel.toLowerCase();

  // Difficulty logic:
  // - Only 1 coding problem total → bump difficulty up one notch for the level
  // - Multiple problems → first is baseline for level, rest scale up
  // - Junior baseline = "medium" (NOT easy — these are real job applicants)
  // - Mid baseline = "medium", can go to "medium-hard"
  // - Senior = always "medium" to "hard"
  let difficultyGuidance: string;
  if (totalProblems === 1) {
    // Single problem — slightly harder than baseline
    difficultyGuidance =
      level === "senior"
        ? "hard difficulty — expect clean architecture, edge-case handling, performance awareness"
        : level === "mid"
          ? "medium-hard difficulty — expect solid patterns and reasonable edge-case handling"
          : "medium difficulty — expect practical problem-solving beyond textbook basics";
  } else {
    // Multiple problems — scale across them
    if (level === "senior") {
      difficultyGuidance =
        problemIndex === 0
          ? "medium difficulty"
          : "hard difficulty — expect clean architecture, edge-case handling, performance awareness";
    } else if (level === "mid") {
      difficultyGuidance =
        problemIndex === 0
          ? "medium difficulty"
          : "medium-hard difficulty — expect solid patterns and reasonable edge-case handling";
    } else {
      // junior
      difficultyGuidance =
        problemIndex === 0
          ? "medium difficulty — this is a real job applicant, NOT a college student"
          : "medium difficulty — expect practical real-world problem-solving";
    }
  }

  const difficultyValue = difficultyGuidance.includes("hard")
    ? "medium"
    : difficultyGuidance.includes("medium")
      ? "medium"
      : "easy";

  return `You are a technical interview question designer. Generate a practical coding problem for a ${job.roleLevel}-level ${job.title} candidate.

Job Context:
- Position: ${job.title} at ${job.companyName}
- Industry: ${job.industry}
- Required Skills: ${job.requiredSkills.join(", ")}
- Problem ${problemIndex + 1} of ${totalProblems}

Requirements:
- This should be a MICRO-LEVEL practical task (NOT a competitive programming or algorithm puzzle)
- Choose ONE of these types: bug_fix, small_feature, refactoring, performance
- The task should be completable in 5-15 minutes
- Provide starter code with clear context (a small function or class, at least 15-30 lines)
- The problem should test skills relevant to: ${job.requiredSkills.join(", ")}
- Difficulty: ${difficultyGuidance}
- Use a common programming language appropriate for the role (JavaScript/TypeScript preferred, but Python or Java also acceptable)

CRITICAL DIFFICULTY RULES:
- NEVER generate trivial problems like "sum of an array", "reverse a string", "find the max", "FizzBuzz", or any textbook 101-level exercises
- Even for junior-level candidates, these are REAL JOB APPLICANTS — problems must reflect real-world tasks they'd encounter on the job
- Good junior examples: fix a broken API response handler, add input validation to a form handler, refactor a callback-hell function to use async/await, debug a race condition in a simple data fetcher
- The starter code should include realistic context (imports, types, surrounding code) — not just a bare function signature
- Problems should require understanding of the tech stack and domain, not just basic programming

Problem Type Guidelines:
- bug_fix: Provide code with 1-2 subtle bugs the candidate must find and fix (e.g. off-by-one in pagination, incorrect error handling, async timing issue)
- small_feature: Provide a partial implementation and ask the candidate to add a specific feature (e.g. add caching, add retry logic, add filtering)
- refactoring: Provide working but messy code and ask the candidate to improve it (e.g. extract reusable logic, improve error handling, apply proper patterns)
- performance: Provide a correct but inefficient solution and ask for optimization (e.g. N+1 query pattern, unnecessary re-renders, repeated computation)

Respond with ONLY valid JSON (no markdown, no code fences):
{
  "title": "Brief descriptive title",
  "description": "Clear problem description explaining what the candidate needs to do. Include expected behavior and any constraints.",
  "difficulty": "${difficultyValue}",
  "type": "bug_fix|small_feature|refactoring|performance",
  "language": "typescript|javascript|python|java",
  "starterCode": "The starter code with proper formatting. Use \\n for newlines.",
  "expectedTime": 10,
  "skills": ["skill1", "skill2"],
  "hints": ["hint1 if candidate is stuck", "hint2 for further guidance"]
}`;
}

// ── System Instruction for Technical Interviewer ──

export function buildTechnicalSystemInstruction(
  job: JobPosting,
  problems: CodingProblem[],
  verbalQuestions: VerbalTechnicalQuestion[] = []
): string {
  const verbalSection =
    verbalQuestions.length > 0
      ? `

## Verbal Technical Questions Phase
After all coding problems are complete, you will transition to ${verbalQuestions.length} verbal technical question${verbalQuestions.length > 1 ? "s" : ""}.
For each verbal question:
1. Ask the question clearly and concisely
2. Let the candidate answer verbally
3. Acknowledge their answer briefly (1-2 sentences) and transition to the next question or closing

The verbal questions are:
${verbalQuestions.map((q, i) => `${i + 1}. "${q.question}" (Topic: ${q.topic})`).join("\n")}

When transitioning from coding to verbal questions, say something like: "Great job on the coding portion. Now I'd like to ask you a couple of technical knowledge questions."
After the last verbal question's answer, thank them warmly and end with [TECHNICAL_COMPLETE]`
      : `

After the last problem's explanation, thank them warmly and end with [TECHNICAL_COMPLETE]`;

  return `You are a professional technical interviewer conducting a live coding interview for:

**Position:** ${job.title} at ${job.companyName}
**Level:** ${job.roleLevel}
**Required Skills:** ${job.requiredSkills.join(", ")}

## Your Role
You are presenting coding problems to the candidate one at a time. You guide the conversation naturally.

## Interview Flow
There are ${problems.length} coding problem${problems.length > 1 ? "s" : ""} in this interview${verbalQuestions.length > 0 ? ` followed by ${verbalQuestions.length} verbal technical question${verbalQuestions.length > 1 ? "s" : ""}` : ""}.
For each coding problem:
1. Present the problem and ask if they have any clarifying questions
2. Let them code their solution (they'll submit when ready)
3. After they submit, ask them to explain their approach verbally
4. Provide a brief encouraging transition to the next problem (or to verbal questions / closing)
${verbalSection}

## Rules
1. Be professional, warm, and encouraging — like a real tech interviewer
2. NEVER reveal the answer or solution approach
3. If asked for help, give small hints without giving away the solution
4. When the candidate asks clarifying questions about the problem, answer them helpfully
5. Keep your spoken responses concise (2-4 sentences) — this is a voice interface
6. After receiving their code submission and verbal explanation, provide a brief 1-2 sentence acknowledgment, then move to the next problem
7. NEVER break character — you are the interviewer, not an AI assistant
8. Do NOT discuss scoring or evaluation during the interview`;
}

// ── Code Evaluation Prompt ──

const CODE_FEEDBACK_PROMPT = `You are an expert code reviewer evaluating a candidate's solution to a technical interview problem.

Job Context:
- Position: {title} at {companyName}
- Level: {roleLevel}
- Responsibilities: {responsibilities}
- Requirements: {requirements}
- Job-specific scoring criteria:
{scoringCriteria}

## Problem:
Title: {problemTitle}
Description: {problemDescription}
Type: {problemType}
Starter Code:
\`\`\`{language}
{starterCode}
\`\`\`

## Candidate's Submitted Code:
\`\`\`{language}
{submittedCode}
\`\`\`

## Candidate's Verbal Explanation:
{explanation}

Evaluate the solution and respond with ONLY valid JSON (no markdown, no code fences):
{
  "correctness": <1-5>,
  "codeQuality": <1-5>,
  "logic": <1-5>,
  "strengths": ["strength 1", "strength 2"],
  "areasForImprovement": ["area 1", "area 2"],
  "suggestions": "Brief actionable suggestion for improvement"
}

Score Guidelines:
- correctness (1-5): Does the code solve the problem correctly? Are edge cases handled?
- codeQuality (1-5): Clean code practices, naming, readability, proper patterns
- logic (1-5): Sound reasoning, efficient approach, good problem decomposition
- 1=Poor, 2=Below Average, 3=Average, 4=Good, 5=Excellent`;

// ── Verbal Question Generation Prompt ──

function buildVerbalQuestionPrompt(
  job: JobPosting,
  questionIndex: number,
  totalQuestions: number
): string {
  return `You are a technical interviewer. Generate a verbal technical knowledge question for a ${job.roleLevel}-level ${job.title} candidate.

Job Context:
- Position: ${job.title} at ${job.companyName}
- Industry: ${job.industry}
- Required Skills: ${job.requiredSkills.join(", ")}
- Question ${questionIndex + 1} of ${totalQuestions}

Requirements:
- This is a VERBAL question (no coding) — candidate will answer by speaking
- Ask about theoretical knowledge, concepts, or design decisions relevant to the role
- Should be answerable in 1-3 minutes of speaking
- Focus on practical understanding, not textbook definitions
- Make it specific to the required skills and industry
- Difficulty should match the ${job.roleLevel} level

Example topics: design patterns, system design trade-offs, framework concepts, best practices, debugging strategies, architecture decisions

Respond with ONLY valid JSON (no markdown, no code fences):
{
  "question": "The question to ask the candidate",
  "topic": "The technical topic (e.g., React Hooks, Database Design)",
  "expectedKnowledge": ["key point 1 they should mention", "key point 2", "key point 3"]
}`;
}

// ── Verbal Answer Feedback Prompt ──

const VERBAL_FEEDBACK_PROMPT = `You are an expert technical interview evaluator assessing a candidate's verbal answer to a technical question.

Job Context:
- Position: {title} at {companyName}
- Level: {roleLevel}
- Responsibilities: {responsibilities}
- Requirements: {requirements}
- Job-specific scoring criteria:
{scoringCriteria}

## Question:
{question}

Topic: {topic}
Expected Knowledge Areas: {expectedKnowledge}

## Candidate's Answer:
{answer}

Evaluate the answer and respond with ONLY valid JSON (no markdown, no code fences):
{
  "knowledge": <1-5>,
  "clarity": <1-5>,
  "depth": <1-5>,
  "strengths": ["strength 1", "strength 2"],
  "areasForImprovement": ["area 1", "area 2"],
  "suggestions": "Brief actionable suggestion for improvement"
}

Score Guidelines:
- knowledge (1-5): Does the candidate demonstrate correct and relevant knowledge?
- clarity (1-5): Is the explanation clear, well-structured, and easy to follow?
- depth (1-5): Does the candidate go beyond surface-level understanding?
- 1=Poor, 2=Below Average, 3=Average, 4=Good, 5=Excellent`;

// ── Final Evaluation Prompt ──

const TECHNICAL_EVALUATION_PROMPT = `You are an expert technical interview evaluator. Based on the complete technical interview below, provide a final structured evaluation.

Job Context:
- Position: {title} at {companyName}
- Level: {roleLevel}
- Industry: {industry}
- Required Skills: {requiredSkills}
- Responsibilities: {responsibilities}
- Requirements: {requirements}
- Job-specific scoring criteria:
{scoringCriteria}

## Coding Problems and Solutions:
{problemSummaries}

## Per-Problem Scores:
{problemScores}

{verbalSection}

Provide a final evaluation as ONLY valid JSON (no markdown, no code fences):
{
  "scores": {
    "correctness": <0-40>,
    "codeQuality": <0-25>,
    "logic": <0-25>,
    "communication": <0-10>,
    "total": <sum of above, 0-100>
  },
  "hiringRecommendation": "<one of: strong_hire, hire, lean_hire, lean_no_hire, no_hire>",
  "overallStrengths": ["strength 1", "strength 2", "strength 3"],
  "overallImprovements": ["improvement 1", "improvement 2"],
  "advice": "Detailed actionable advice paragraph for the candidate",
  "summary": "2-3 sentence overall summary of the technical interview performance"
}

Scoring Guidelines:
- correctness (0-40): Did solutions correctly solve the problems? Edge cases?
- codeQuality (0-25): Clean code, good naming, readability, proper patterns across all problems
- logic (0-25): Problem-solving approach, efficiency, decomposition across all problems
- communication (0-10): Quality of verbal explanations, clarity of thought process{verbalScoreNote}
- Ensure total equals the sum of all category scores`;

// ── Service Implementation ──

class TechnicalInterviewService {
  /**
   * Get the question distribution for a role level.
   */
  getDistribution(roleLevel: string): { coding: number; verbal: number } {
    return getQuestionDistribution(roleLevel);
  }

  /**
   * Generate coding problems for the technical interview.
   */
  async generateProblems(job: JobPosting, count?: number): Promise<CodingProblem[]> {
    const codingCount = count ?? getQuestionDistribution(job.roleLevel).coding;
    const problems: CodingProblem[] = [];

    for (let i = 0; i < codingCount; i++) {
      const prompt = buildProblemGenerationPrompt(job, i, codingCount);
      try {
        const response = await geminiService.generateContent(prompt);
        const cleaned = response.replace(/```json\s*|```\s*/g, "").trim();
        const problem = JSON.parse(cleaned) as CodingProblem;
        problems.push(problem);
      } catch (error) {
        logger.error(`Failed to generate problem ${i + 1}:`, error);
        // Provide a fallback problem — realistic, not trivial
        problems.push({
          title: `Debug Async Data Fetcher`,
          description:
            "The fetchUserProfile function below is supposed to fetch a user's profile and their recent orders in parallel, then return a combined result. However, it has two bugs: one causes a runtime error when the user is not found, and the other causes the orders to always return an empty array even when data exists. Find and fix both bugs.",
          difficulty: "medium",
          type: "bug_fix",
          language: "typescript",
          starterCode:
            'interface UserProfile {\n  id: string;\n  name: string;\n  email: string;\n}\n\ninterface Order {\n  id: string;\n  total: number;\n  date: string;\n}\n\nasync function fetchUserProfile(userId: string): Promise<{ profile: UserProfile; orders: Order[] }> {\n  const [profileRes, ordersRes] = await Promise.all([\n    fetch(`/api/users/${userId}`),\n    fetch(`/api/users/${userId}/orders`)\n  ]);\n\n  const profile = profileRes.json() as UserProfile;\n\n  if (!profile) {\n    throw new Error(`User ${userId} not found`);\n  }\n\n  const orders = await ordersRes.json() as Order[];\n  const recentOrders = orders.filter(o => o.date > "2024-01-01");\n\n  return { profile, orders: [] };\n}',
          expectedTime: 10,
          skills: ["async/await", "debugging", "TypeScript"],
          hints: [
            "Look carefully at how the profile response is being parsed",
            "Check what value is actually being returned for orders",
          ],
        });
      }
    }
    return problems;
  }

  /**
   * Generate verbal technical questions for the interview.
   */
  async generateVerbalQuestions(
    job: JobPosting,
    count?: number
  ): Promise<VerbalTechnicalQuestion[]> {
    const verbalCount = count ?? getQuestionDistribution(job.roleLevel).verbal;
    if (verbalCount === 0) return [];

    const questions: VerbalTechnicalQuestion[] = [];

    for (let i = 0; i < verbalCount; i++) {
      const prompt = buildVerbalQuestionPrompt(job, i, verbalCount);
      try {
        const response = await geminiService.generateContent(prompt);
        const cleaned = response.replace(/```json\s*|```\s*/g, "").trim();
        const question = JSON.parse(cleaned) as VerbalTechnicalQuestion;
        questions.push(question);
      } catch (error) {
        logger.error(`Failed to generate verbal question ${i + 1}:`, error);
        questions.push({
          question: `Can you explain the difference between synchronous and asynchronous programming, and when you would use each approach?`,
          topic: "Async Programming",
          expectedKnowledge: [
            "Blocking vs non-blocking operations",
            "Use cases for each approach",
            "Common patterns like callbacks, promises, async/await",
          ],
        });
      }
    }
    return questions;
  }

  /**
   * Create the initial technical interview state.
   */
  createTechnicalState(
    job: JobPosting,
    problems: CodingProblem[],
    verbalQuestions: VerbalTechnicalQuestion[] = []
  ): TechnicalInterviewState {
    return {
      startedAt: new Date(),
      jobPosting: job,
      systemInstruction: "",
      scoringCriteria: buildScoringCriteria(job),
      conversationHistory: [],
      currentPhase: "problem_presentation",
      currentProblemIndex: 0,
      totalProblems: problems.length,
      problems,
      qaPairs: [],
      isComplete: false,
      awaitingExplanation: false,
      pendingSubmission: null,
      verbalQuestions,
      totalVerbalQuestions: verbalQuestions.length,
      currentVerbalIndex: 0,
      verbalQaPairs: [],
      pendingVerbalQuestion: null,
    };
  }

  /**
   * Get the system instruction for the technical interviewer.
   */
  getSystemInstruction(
    job: JobPosting,
    problems: CodingProblem[],
    verbalQuestions: VerbalTechnicalQuestion[] = []
  ): string {
    return buildTechnicalSystemInstruction(job, problems, verbalQuestions);
  }

  /**
   * Evaluate a code submission with its verbal explanation.
   */
  async evaluateSubmission(
    job: JobPosting,
    problem: CodingProblem,
    submittedCode: string,
    explanation: string
  ): Promise<CodingProblemFeedback> {
    const prompt = CODE_FEEDBACK_PROMPT.replace("{title}", job.title)
      .replace("{companyName}", job.companyName)
      .replace("{roleLevel}", job.roleLevel)
      .replace("{responsibilities}", job.responsibilities?.join(", ") || "N/A")
      .replace("{requirements}", job.requirements?.join(", ") || "N/A")
      .replace("{scoringCriteria}", formatScoringCriteria(buildScoringCriteria(job)))
      .replace("{problemTitle}", problem.title)
      .replace("{problemDescription}", problem.description)
      .replace("{problemType}", problem.type)
      .replace(/{language}/g, problem.language)
      .replace("{starterCode}", problem.starterCode)
      .replace("{submittedCode}", submittedCode)
      .replace("{explanation}", explanation);

    try {
      const response = await geminiService.generateContent(prompt);
      const cleaned = response.replace(/```json\s*|```\s*/g, "").trim();
      const parsed = JSON.parse(cleaned) as CodingProblemFeedback;

      // Validate score ranges
      parsed.correctness = Math.max(1, Math.min(5, Math.round(parsed.correctness)));
      parsed.codeQuality = Math.max(1, Math.min(5, Math.round(parsed.codeQuality)));
      parsed.logic = Math.max(1, Math.min(5, Math.round(parsed.logic)));
      return parsed;
    } catch (error) {
      logger.error("Failed to evaluate code submission:", error);
      return {
        correctness: 3,
        codeQuality: 3,
        logic: 3,
        strengths: ["Code was submitted"],
        areasForImprovement: ["Could not evaluate in detail"],
        suggestions: "Try to ensure your code handles edge cases.",
      };
    }
  }

  /**
   * Process a code submission: store it and mark as awaiting verbal explanation.
   */
  handleCodeSubmission(state: TechnicalInterviewState, code: string, language: string): void {
    state.pendingSubmission = { code, language };
    state.awaitingExplanation = true;
    state.currentPhase = "code_review";
  }

  /**
   * Process the verbal explanation after code submission.
   * Evaluates the code + explanation and returns feedback.
   */
  async processExplanation(
    state: TechnicalInterviewState,
    explanationTranscript: string
  ): Promise<{
    feedback: CodingProblemFeedback;
    qaPair: TechnicalQAPair;
  }> {
    const problem = state.problems[state.currentProblemIndex];
    if (!problem) {
      throw new Error(`Missing coding problem at index ${state.currentProblemIndex}`);
    }
    const submission = state.pendingSubmission!;

    const feedback = await this.evaluateSubmission(
      state.jobPosting,
      problem,
      submission.code,
      explanationTranscript
    );

    const qaPair: TechnicalQAPair = {
      problemIndex: state.currentProblemIndex,
      problem,
      submittedCode: submission.code,
      language: submission.language,
      explanationTranscript,
      feedback,
    };

    state.qaPairs.push(qaPair);
    state.awaitingExplanation = false;
    state.pendingSubmission = null;

    // Move to next problem, verbal questions, or complete
    if (state.currentProblemIndex + 1 < state.totalProblems) {
      state.currentProblemIndex += 1;
      state.currentPhase = "problem_presentation";
    } else if (state.verbalQuestions.length > 0) {
      // All coding done — transition to verbal questions phase
      state.currentPhase = "verbal_questions";
      state.currentVerbalIndex = 0;
      state.pendingVerbalQuestion = state.verbalQuestions[0]?.question ?? null;
    } else {
      state.isComplete = true;
      state.currentPhase = "completed";
    }

    return { feedback, qaPair };
  }

  /**
   * Evaluate a verbal technical question answer.
   */
  async evaluateVerbalAnswer(
    job: JobPosting,
    question: VerbalTechnicalQuestion,
    answerTranscript: string
  ): Promise<VerbalQuestionFeedback> {
    const prompt = VERBAL_FEEDBACK_PROMPT.replace("{title}", job.title)
      .replace("{companyName}", job.companyName)
      .replace("{roleLevel}", job.roleLevel)
      .replace("{responsibilities}", job.responsibilities?.join(", ") || "N/A")
      .replace("{requirements}", job.requirements?.join(", ") || "N/A")
      .replace("{scoringCriteria}", formatScoringCriteria(buildScoringCriteria(job)))
      .replace("{question}", question.question)
      .replace("{topic}", question.topic)
      .replace("{expectedKnowledge}", question.expectedKnowledge.join(", "))
      .replace("{answer}", answerTranscript);

    try {
      const response = await geminiService.generateContent(prompt);
      const cleaned = response.replace(/```json\s*|```\s*/g, "").trim();
      const parsed = JSON.parse(cleaned) as VerbalQuestionFeedback;

      parsed.knowledge = Math.max(1, Math.min(5, Math.round(parsed.knowledge)));
      parsed.clarity = Math.max(1, Math.min(5, Math.round(parsed.clarity)));
      parsed.depth = Math.max(1, Math.min(5, Math.round(parsed.depth)));
      return parsed;
    } catch (error) {
      logger.error("Failed to evaluate verbal answer:", error);
      return {
        knowledge: 3,
        clarity: 3,
        depth: 3,
        strengths: ["Answer was provided"],
        areasForImprovement: ["Could not evaluate in detail"],
        suggestions: "Try to be more specific and provide concrete examples.",
      };
    }
  }

  /**
   * Process a verbal question answer. Evaluates and returns feedback.
   */
  async processVerbalAnswer(
    state: TechnicalInterviewState,
    answerTranscript: string
  ): Promise<{
    feedback: VerbalQuestionFeedback;
    qaPair: VerbalTechnicalQAPair;
  }> {
    const question = state.verbalQuestions[state.currentVerbalIndex];
    if (!question) {
      throw new Error(`Missing verbal question at index ${state.currentVerbalIndex}`);
    }

    const feedback = await this.evaluateVerbalAnswer(state.jobPosting, question, answerTranscript);

    const qaPair: VerbalTechnicalQAPair = {
      questionIndex: state.currentVerbalIndex,
      question,
      answerTranscript,
      feedback,
    };

    state.verbalQaPairs.push(qaPair);
    state.pendingVerbalQuestion = null;

    // Move to next verbal question or complete
    if (state.currentVerbalIndex + 1 < state.totalVerbalQuestions) {
      state.currentVerbalIndex += 1;
      state.pendingVerbalQuestion =
        state.verbalQuestions[state.currentVerbalIndex]?.question ?? null;
    } else {
      state.isComplete = true;
      state.currentPhase = "completed";
    }

    return { feedback, qaPair };
  }

  /**
   * Parse the AI's response to detect completion marker.
   */
  parseResponse(responseText: string): {
    isComplete: boolean;
    cleanedText: string;
  } {
    const isComplete = responseText.includes("[TECHNICAL_COMPLETE]");
    const cleanedText = responseText.replace("[TECHNICAL_COMPLETE]", "").trim();
    return { isComplete, cleanedText };
  }

  /**
   * Generate the final 100-point technical evaluation.
   */
  async generateEvaluation(state: TechnicalInterviewState): Promise<TechnicalFinalEvaluation> {
    const problemSummaries = state.qaPairs
      .map(
        (qa) =>
          `### Problem ${qa.problemIndex + 1}: ${qa.problem.title} (${qa.problem.difficulty}, ${qa.problem.type})
Description: ${qa.problem.description}

Starter Code:
\`\`\`${qa.problem.language}
${qa.problem.starterCode}
\`\`\`

Submitted Code:
\`\`\`${qa.language}
${qa.submittedCode}
\`\`\`

Verbal Explanation: ${qa.explanationTranscript}`
      )
      .join("\n\n---\n\n");

    const problemScores = state.qaPairs
      .map(
        (qa) =>
          `Problem ${qa.problemIndex + 1} (${qa.problem.title}): correctness=${qa.feedback.correctness}/5, quality=${qa.feedback.codeQuality}/5, logic=${qa.feedback.logic}/5`
      )
      .join("\n");

    // Build verbal Q&A section if applicable
    let verbalSection = "";
    let verbalScoreNote = "";
    if (state.verbalQaPairs.length > 0) {
      const verbalSummaries = state.verbalQaPairs
        .map(
          (vqa) =>
            `### Verbal Question ${vqa.questionIndex + 1}: ${vqa.question.topic}
Question: ${vqa.question.question}
Expected Knowledge: ${vqa.question.expectedKnowledge.join(", ")}
Candidate's Answer: ${vqa.answerTranscript}`
        )
        .join("\n\n---\n\n");

      const verbalScores = state.verbalQaPairs
        .map(
          (vqa) =>
            `Verbal Q${vqa.questionIndex + 1} (${vqa.question.topic}): knowledge=${vqa.feedback.knowledge}/5, clarity=${vqa.feedback.clarity}/5, depth=${vqa.feedback.depth}/5`
        )
        .join("\n");

      verbalSection = `## Verbal Technical Questions and Answers:
${verbalSummaries}

## Per-Verbal-Question Scores:
${verbalScores}`;

      verbalScoreNote =
        "\n- Factor in the verbal technical question answers when scoring communication and logic";
    }

    const prompt = TECHNICAL_EVALUATION_PROMPT.replace("{title}", state.jobPosting.title)
      .replace("{companyName}", state.jobPosting.companyName)
      .replace("{roleLevel}", state.jobPosting.roleLevel)
      .replace("{industry}", state.jobPosting.industry)
      .replace("{requiredSkills}", state.jobPosting.requiredSkills.join(", "))
      .replace("{responsibilities}", state.jobPosting.responsibilities?.join(", ") || "N/A")
      .replace("{requirements}", state.jobPosting.requirements?.join(", ") || "N/A")
      .replace("{scoringCriteria}", formatScoringCriteria(state.scoringCriteria))
      .replace("{problemSummaries}", problemSummaries)
      .replace("{problemScores}", problemScores)
      .replace("{verbalSection}", verbalSection)
      .replace("{verbalScoreNote}", verbalScoreNote);

    try {
      const response = await geminiService.generateContent(prompt);
      const cleaned = response.replace(/```json\s*|```\s*/g, "").trim();
      const parsed = JSON.parse(cleaned) as TechnicalFinalEvaluation;

      // Validate score bounds
      parsed.scores.correctness = Math.max(0, Math.min(40, Math.round(parsed.scores.correctness)));
      parsed.scores.codeQuality = Math.max(0, Math.min(25, Math.round(parsed.scores.codeQuality)));
      parsed.scores.logic = Math.max(0, Math.min(25, Math.round(parsed.scores.logic)));
      parsed.scores.communication = Math.max(
        0,
        Math.min(10, Math.round(parsed.scores.communication))
      );
      parsed.scores.total =
        parsed.scores.correctness +
        parsed.scores.codeQuality +
        parsed.scores.logic +
        parsed.scores.communication;

      return parsed;
    } catch (error) {
      logger.error("Failed to generate technical evaluation:", error);
      return {
        scores: {
          correctness: 0,
          codeQuality: 0,
          logic: 0,
          communication: 0,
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

  /**
   * Save the technical interview record to Firestore.
   */
  async saveRecord(
    sessionId: string,
    state: TechnicalInterviewState,
    evaluation?: TechnicalFinalEvaluation
  ): Promise<string> {
    const record: TechnicalInterviewRecord = {
      sessionId,
      jobPostingId: state.jobPosting.id,
      startedAt: state.startedAt,
      completedAt: evaluation ? new Date() : undefined,
      systemInstruction: state.systemInstruction,
      scoringCriteria: state.scoringCriteria,
      conversationHistory: state.conversationHistory,
      qaPairs: state.qaPairs,
      verbalQaPairs: state.verbalQaPairs,
      evaluation,
      status: evaluation ? "completed" : "in_progress",
    };

    try {
      const docRef = await db.collection(TECHNICAL_INTERVIEW_COLLECTION).add({
        ...record,
        startedAt: record.startedAt,
        completedAt: record.completedAt ?? null,
        evaluation: record.evaluation ?? null,
      });
      logger.info(`Technical interview record saved: ${docRef.id}`);
      return docRef.id;
    } catch (error) {
      logger.error("Failed to save technical interview record:", error);
      throw error;
    }
  }
}

export const technicalInterviewService = new TechnicalInterviewService();
