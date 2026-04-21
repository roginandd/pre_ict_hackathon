// @ts-nocheck
import { db } from "../config/firebase.js";
import { geminiService } from "../features/voice-chat/services/gemini.service.js";
import { logger } from "../utils/logger.js";
import type {
  FinalEvaluation,
  TechnicalFinalEvaluation,
  JobFitFinalEvaluation,
  FinalHiringDecision,
  UnifiedHiringSession,
} from "../features/voice-chat/types/index.js";

// ── Weighting config ──

interface WeightConfig {
  resume: number;
  phase1: number;
  phase2: number;
  phase3: number;
}

const DEFAULT_WEIGHTS: WeightConfig = {
  resume: 20,
  phase1: 25,
  phase2: 35,
  phase3: 20,
};

/**
 * Adjust weights based on role level:
 * - Junior: heavier technical weight
 * - Senior: heavier job-fit and communication weight
 */
function getWeightsForRole(roleLevel: string): WeightConfig {
  const level = roleLevel.toLowerCase();
  if (level === "intern" || level === "junior") {
    return { resume: 15, phase1: 20, phase2: 45, phase3: 20 };
  }
  if (level === "senior") {
    return { resume: 15, phase1: 25, phase2: 30, phase3: 30 };
  }
  return DEFAULT_WEIGHTS;
}

// ── Interfaces for input ──

export interface GenerateFinalDecisionInput {
  applicationId: string;
  jobPostingId: string;
  userId: string;
  roleLevel: string;
  jobTitle: string;
  companyName: string;
  resumeScore: number; // 0-100 from application evaluation
  resumeStrengths: string[];
  resumeWeaknesses: string[];
  phase1Evaluation: FinalEvaluation;
  phase2Evaluation: TechnicalFinalEvaluation;
  phase3Evaluation: JobFitFinalEvaluation;
}

// ── Service ──

class HiringDecisionService {
  /**
   * Generate the final cross-phase hiring decision using Gemini.
   */
  async generateFinalDecision(input: GenerateFinalDecisionInput): Promise<FinalHiringDecision> {
    const weights = getWeightsForRole(input.roleLevel);

    // Compute weighted scores
    const resumeWeighted = (input.resumeScore / 100) * weights.resume;
    const phase1Weighted = (input.phase1Evaluation.scores.total / 100) * weights.phase1;
    const phase2Weighted = (input.phase2Evaluation.scores.total / 100) * weights.phase2;
    const phase3Weighted = (input.phase3Evaluation.scores.total / 100) * weights.phase3;
    const totalWeighted = Math.round(
      resumeWeighted + phase1Weighted + phase2Weighted + phase3Weighted
    );

    const prompt = this.buildPrompt(input, weights, totalWeighted);

    try {
      const raw = await geminiService.generateContent(prompt);
      const parsed = this.parseResponse(raw, input, weights, totalWeighted);
      return parsed;
    } catch (err) {
      logger.error("Failed to generate final hiring decision via Gemini:", err);
      // Fallback: deterministic decision based on weighted score
      return this.buildFallbackDecision(input, weights, totalWeighted);
    }
  }

  /**
   * Save the unified hiring session to Firestore.
   */
  async saveSession(session: UnifiedHiringSession): Promise<void> {
    const ref = db.collection("unifiedHiringSessions").doc(session.id);
    await ref.set({
      ...session,
      startedAt: session.startedAt,
      completedAt: session.completedAt ?? null,
    });
    logger.info(`Unified hiring session saved: ${session.id}`);
  }

  // ── Private helpers ──

  private buildPrompt(
    input: GenerateFinalDecisionInput,
    weights: WeightConfig,
    totalWeighted: number
  ): string {
    return `You are a senior hiring committee evaluator. You have reviewed a candidate across the entire hiring pipeline for the role of "${input.jobTitle}" at "${input.companyName}" (${input.roleLevel} level).

Your task is to produce a FINAL HIRING DECISION based on data from all stages.

## Evaluation Weights
- Resume Evaluation: ${weights.resume}% (raw score: ${input.resumeScore}/100)
- Phase 1 — Introduction Interview: ${weights.phase1}% (raw score: ${input.phase1Evaluation.scores.total}/100)
- Phase 2 — Technical Interview: ${weights.phase2}% (raw score: ${input.phase2Evaluation.scores.total}/100)
- Phase 3 — Job Fit Interview: ${weights.phase3}% (raw score: ${input.phase3Evaluation.scores.total}/100)
- Computed Weighted Score: ${totalWeighted}/100

## Resume Evaluation Data
- Overall Score: ${input.resumeScore}/100
- Strengths: ${input.resumeStrengths.join("; ")}
- Weaknesses: ${input.resumeWeaknesses.join("; ")}

## Phase 1 — Introduction Interview Results
- Scores: Background ${input.phase1Evaluation.scores.background}/25, Technical Knowledge ${input.phase1Evaluation.scores.technical}/25, Motivation ${input.phase1Evaluation.scores.motivation}/20, Communication ${input.phase1Evaluation.scores.communication}/20, Professionalism ${input.phase1Evaluation.scores.professionalism}/10
- Total: ${input.phase1Evaluation.scores.total}/100
- Recommendation: ${input.phase1Evaluation.hiringRecommendation}
- Summary: ${input.phase1Evaluation.summary}
- Strengths: ${input.phase1Evaluation.overallStrengths.join("; ")}
- Improvements: ${input.phase1Evaluation.overallImprovements.join("; ")}

## Phase 2 — Technical Interview Results
- Scores: Correctness ${input.phase2Evaluation.scores.correctness}/40, Code Quality ${input.phase2Evaluation.scores.codeQuality}/25, Logic ${input.phase2Evaluation.scores.logic}/25, Communication ${input.phase2Evaluation.scores.communication}/10
- Total: ${input.phase2Evaluation.scores.total}/100
- Recommendation: ${input.phase2Evaluation.hiringRecommendation}
- Summary: ${input.phase2Evaluation.summary}
- Strengths: ${input.phase2Evaluation.overallStrengths.join("; ")}
- Improvements: ${input.phase2Evaluation.overallImprovements.join("; ")}

## Phase 3 — Job Fit Interview Results
- Scores: Work Style Alignment ${input.phase3Evaluation.scores.workStyleAlignment}/30, Conflict Handling ${input.phase3Evaluation.scores.conflictHandling}/30, Motivation Alignment ${input.phase3Evaluation.scores.motivationAlignment}/25, Communication & Presence ${input.phase3Evaluation.scores.communicationPresence}/15
- Total: ${input.phase3Evaluation.scores.total}/100
- Recommendation: ${input.phase3Evaluation.hiringRecommendation}
- Summary: ${input.phase3Evaluation.summary}
- Strengths: ${input.phase3Evaluation.overallStrengths.join("; ")}
- Improvements: ${input.phase3Evaluation.overallImprovements.join("; ")}

## Behavioral Consistency Analysis
Compare the candidate's resume claims against their actual interview performance. Look for:
- Resume experience claims vs. demonstrated technical ability in Phase 2
- Self-described strengths in Phase 1 vs. actual performance across Phase 2 and Phase 3
- Motivation statements in Phase 1 vs. values demonstrated in Phase 3
Note any inconsistencies or confirmations.

## Decision Criteria
Based on the weighted score of ${totalWeighted}/100:
- ≥ 85: "offer_extended"
- 70–84: "conditional_offer"
- 55–69: "talent_pool"
- < 55: "rejected"

You may adjust the decision ±1 tier based on behavioral consistency findings and qualitative assessment, but justify any deviation.

## Required Output (strict JSON)
Respond with ONLY a valid JSON object (no markdown fences, no commentary):
{
  "decision": "offer_extended" | "conditional_offer" | "talent_pool" | "rejected",
  "overallScore": <number 0-100>,
  "performanceSummary": {
    "topStrengths": ["<strength 1>", ..., "<strength 5>"],
    "areasForImprovement": ["<area 1>", ..., "<area 5>"],
    "behavioralPatterns": ["<pattern 1>", "<pattern 2>", "<pattern 3>"],
    "technicalCapability": "<1-2 sentence summary>",
    "culturalAlignment": "<1-2 sentence summary>"
  },
  "developmentRoadmap": {
    "skillsToStrengthen": ["<skill 1>", "<skill 2>", "<skill 3>"],
    "interviewImprovements": ["<tip 1>", "<tip 2>"],
    "communicationImprovements": ["<tip 1>", "<tip 2>"],
    "careerPositioning": ["<advice 1>", "<advice 2>"]
  },
  "consistencyCheck": {
    "resumeVsInterview": "<1-2 sentences>",
    "selfDescriptionVsPerformance": "<1-2 sentences>",
    "overallConsistency": "consistent" | "minor_gaps" | "significant_gaps"
  },
  "summary": "<3-4 sentence hiring committee summary>"
}`;
  }

  private parseResponse(
    raw: string,
    input: GenerateFinalDecisionInput,
    weights: WeightConfig,
    totalWeighted: number
  ): FinalHiringDecision {
    // Strip markdown fences if present
    let cleaned = raw.trim();
    if (cleaned.startsWith("```")) {
      cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
    }

    const parsed = JSON.parse(cleaned);

    const validDecisions = ["offer_extended", "conditional_offer", "talent_pool", "rejected"];
    const decision = validDecisions.includes(parsed.decision)
      ? parsed.decision
      : this.decisionFromScore(totalWeighted);

    const validConsistency = ["consistent", "minor_gaps", "significant_gaps"];
    const consistency = validConsistency.includes(parsed.consistencyCheck?.overallConsistency)
      ? parsed.consistencyCheck.overallConsistency
      : "consistent";

    return {
      decision,
      overallScore: typeof parsed.overallScore === "number" ? parsed.overallScore : totalWeighted,
      scoreBreakdown: {
        resumeScore: {
          raw: input.resumeScore,
          weighted: Math.round((input.resumeScore / 100) * weights.resume),
          weight: weights.resume,
        },
        phase1Score: {
          raw: input.phase1Evaluation.scores.total,
          weighted: Math.round((input.phase1Evaluation.scores.total / 100) * weights.phase1),
          weight: weights.phase1,
        },
        phase2Score: {
          raw: input.phase2Evaluation.scores.total,
          weighted: Math.round((input.phase2Evaluation.scores.total / 100) * weights.phase2),
          weight: weights.phase2,
        },
        phase3Score: {
          raw: input.phase3Evaluation.scores.total,
          weighted: Math.round((input.phase3Evaluation.scores.total / 100) * weights.phase3),
          weight: weights.phase3,
        },
      },
      performanceSummary: {
        topStrengths: this.ensureArray(parsed.performanceSummary?.topStrengths, 5),
        areasForImprovement: this.ensureArray(parsed.performanceSummary?.areasForImprovement, 5),
        behavioralPatterns: this.ensureArray(parsed.performanceSummary?.behavioralPatterns, 3),
        technicalCapability: parsed.performanceSummary?.technicalCapability ?? "No data available.",
        culturalAlignment: parsed.performanceSummary?.culturalAlignment ?? "No data available.",
      },
      developmentRoadmap: {
        skillsToStrengthen: this.ensureArray(parsed.developmentRoadmap?.skillsToStrengthen, 3),
        interviewImprovements: this.ensureArray(
          parsed.developmentRoadmap?.interviewImprovements,
          2
        ),
        communicationImprovements: this.ensureArray(
          parsed.developmentRoadmap?.communicationImprovements,
          2
        ),
        careerPositioning: this.ensureArray(parsed.developmentRoadmap?.careerPositioning, 2),
      },
      consistencyCheck: {
        resumeVsInterview: parsed.consistencyCheck?.resumeVsInterview ?? "Unable to assess.",
        selfDescriptionVsPerformance:
          parsed.consistencyCheck?.selfDescriptionVsPerformance ?? "Unable to assess.",
        overallConsistency: consistency,
      },
      summary: parsed.summary ?? "Evaluation completed.",
    };
  }

  private buildFallbackDecision(
    input: GenerateFinalDecisionInput,
    weights: WeightConfig,
    totalWeighted: number
  ): FinalHiringDecision {
    return {
      decision: this.decisionFromScore(totalWeighted),
      overallScore: totalWeighted,
      scoreBreakdown: {
        resumeScore: {
          raw: input.resumeScore,
          weighted: Math.round((input.resumeScore / 100) * weights.resume),
          weight: weights.resume,
        },
        phase1Score: {
          raw: input.phase1Evaluation.scores.total,
          weighted: Math.round((input.phase1Evaluation.scores.total / 100) * weights.phase1),
          weight: weights.phase1,
        },
        phase2Score: {
          raw: input.phase2Evaluation.scores.total,
          weighted: Math.round((input.phase2Evaluation.scores.total / 100) * weights.phase2),
          weight: weights.phase2,
        },
        phase3Score: {
          raw: input.phase3Evaluation.scores.total,
          weighted: Math.round((input.phase3Evaluation.scores.total / 100) * weights.phase3),
          weight: weights.phase3,
        },
      },
      performanceSummary: {
        topStrengths: [
          ...input.phase1Evaluation.overallStrengths.slice(0, 2),
          ...input.phase2Evaluation.overallStrengths.slice(0, 2),
          ...input.phase3Evaluation.overallStrengths.slice(0, 1),
        ],
        areasForImprovement: [
          ...input.phase1Evaluation.overallImprovements.slice(0, 2),
          ...input.phase2Evaluation.overallImprovements.slice(0, 2),
          ...input.phase3Evaluation.overallImprovements.slice(0, 1),
        ],
        behavioralPatterns: ["See individual phase evaluations for detailed patterns."],
        technicalCapability: input.phase2Evaluation.summary,
        culturalAlignment: input.phase3Evaluation.summary,
      },
      developmentRoadmap: {
        skillsToStrengthen: ["Review individual phase feedback for specific recommendations."],
        interviewImprovements: ["Practice with more mock interviews."],
        communicationImprovements: ["Focus on structured responses."],
        careerPositioning: ["Continue building relevant experience."],
      },
      consistencyCheck: {
        resumeVsInterview: "Automated assessment — see individual phases.",
        selfDescriptionVsPerformance: "Automated assessment — see individual phases.",
        overallConsistency: "consistent",
      },
      summary: `Candidate completed all interview phases with a weighted score of ${totalWeighted}/100.`,
    };
  }

  private decisionFromScore(score: number): FinalHiringDecision["decision"] {
    if (score >= 85) return "offer_extended";
    if (score >= 70) return "conditional_offer";
    if (score >= 55) return "talent_pool";
    return "rejected";
  }

  private ensureArray(arr: unknown, maxLen: number): string[] {
    if (!Array.isArray(arr)) return [];
    return arr.filter((item): item is string => typeof item === "string").slice(0, maxLen);
  }
}

export const hiringDecisionService = new HiringDecisionService();
