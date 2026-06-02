import { getOverallMastery } from "./masteryEngine";
import { getWeakAreas } from "./weakAreaEngine";

export interface ReadinessResult {
  readinessScore: number;
  confidenceScore: number;
  level: "Not Ready" | "Developing" | "Almost Ready" | "Exam Ready";
  weakAreaCount: number;
  criticalWeakAreaCount: number;
  completedMissionCount: number;
}

export interface ReadinessBreakdown {
  masteryContribution: number;
  weakAreaContribution: number;
  completionContribution: number;
  criticalWeakPenalty: number;
}

/**
 * Maps a readiness score to a descriptive GED readiness level.
 */
export function getReadinessLevel(readinessScore: number): "Not Ready" | "Developing" | "Almost Ready" | "Exam Ready" {
  if (readinessScore <= 39) return "Not Ready";
  if (readinessScore <= 59) return "Developing";
  if (readinessScore <= 79) return "Almost Ready";
  return "Exam Ready";
}

/**
 * Calculates exam confidence as average of readiness score and overall mastery.
 */
export function getExamConfidence(readinessScore: number, overallMastery: number): number {
  return Math.round((readinessScore + overallMastery) / 2);
}

/**
 * Computes readiness contributions and critical weak area penalties.
 */
export function getReadinessBreakdown(
  overallMastery: number,
  weakAreaCount: number,
  completedMissionCount: number,
  totalMissionCount: number,
  criticalWeakAreaCount: number
): ReadinessBreakdown {
  // Mastery contribution (60%)
  const masteryContribution = Math.round(overallMastery * 0.6);

  // Weak area contribution (20%)
  let weakAreaScore = 60;
  if (weakAreaCount === 0) weakAreaScore = 100;
  else if (weakAreaCount === 1) weakAreaScore = 90;
  else if (weakAreaCount === 2) weakAreaScore = 80;
  else if (weakAreaCount === 3) weakAreaScore = 70;
  const weakAreaContribution = Math.round(weakAreaScore * 0.2);

  // Mission completion contribution (20%)
  const completionRatio = totalMissionCount > 0 ? (completedMissionCount / totalMissionCount) : 0;
  const completionScore = completionRatio * 100;
  const completionContribution = Math.round(completionScore * 0.2);

  // Critical weak area penalty
  let criticalWeakPenalty = 0;
  if (criticalWeakAreaCount === 1) criticalWeakPenalty = -5;
  else if (criticalWeakAreaCount === 2) criticalWeakPenalty = -10;
  else if (criticalWeakAreaCount >= 3) criticalWeakPenalty = -15;

  return {
    masteryContribution,
    weakAreaContribution,
    completionContribution,
    criticalWeakPenalty
  };
}

/**
 * Calculates user's readiness score combining average mastery, weak areas,
 * completion, and critical weak penalties. Returns null if there is no quiz data.
 */
export function calculateReadiness(
  completedMissionCount: number,
  totalMissionCount: number
): ReadinessResult | null {
  const overallMastery = getOverallMastery();
  if (overallMastery === null) {
    return null;
  }

  const weakAreas = getWeakAreas();
  const weakAreaCount = weakAreas.length;
  
  // A critical weak area has topic mastery < 40
  const criticalWeakAreaCount = weakAreas.filter(area => area.mastery < 40).length;

  const breakdown = getReadinessBreakdown(
    overallMastery,
    weakAreaCount,
    completedMissionCount,
    totalMissionCount,
    criticalWeakAreaCount
  );

  // Sum raw values and round final score
  const rawScore = 
    breakdown.masteryContribution + 
    breakdown.weakAreaContribution + 
    breakdown.completionContribution + 
    breakdown.criticalWeakPenalty;

  const readinessScore = Math.max(0, Math.min(100, Math.round(rawScore)));
  const confidenceScore = getExamConfidence(readinessScore, overallMastery);
  const level = getReadinessLevel(readinessScore);

  return {
    readinessScore,
    confidenceScore,
    level,
    weakAreaCount,
    criticalWeakAreaCount,
    completedMissionCount
  };
}
