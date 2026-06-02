import { getOverallMastery, loadMasteryRecords } from "./masteryEngine";
import { getWeakAreas } from "./weakAreaEngine";
import { calculateReadiness } from "./readinessEngine";
import { getStreakData } from "./streakEngine";
import { getRevisionStats } from "./revisionEngine";
import { getLevelInfo } from "./gamificationEngine";

export interface PassPrediction {
  passProbability: number;
  predictionConfidence: number;
  expectedScoreRange: {
    min: number;
    max: number;
  };
  riskLevel: "High Risk" | "Moderate Risk" | "Low Risk";
  readinessStatus: "Not Ready" | "Developing" | "Almost Ready" | "Exam Ready";
  estimatedWeeksToReady: number;
  biggestRiskFactor: string;
  trend: "Improving" | "Stable" | "Declining";
}

export interface PredictionBreakdown {
  mastery: number;
  readiness: number;
  consistency: number;
  revision: number;
  xp: number;
}

const HISTORY_KEY = "aptivon_prediction_history";

/**
 * Returns local date formatted as YYYY-MM-DD.
 */
function getTodayString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Computes prediction breakdown metrics (0-100 scale).
 */
export function getPredictionBreakdown(
  completedMissionCount: number = 0,
  totalMissionCount: number = 0
): PredictionBreakdown {
  const overallMastery = getOverallMastery();
  if (overallMastery === null) {
    return { mastery: 0, readiness: 0, consistency: 0, revision: 0, xp: 0 };
  }

  const readiness = calculateReadiness(completedMissionCount, totalMissionCount);
  const readinessScore = readiness ? readiness.readinessScore : 0;

  const streak = getStreakData();
  const consistency = streak.weeklyConsistency;

  const revStats = getRevisionStats();
  const revision = Math.max(0, 100 - (revStats.dueToday * 10));

  const lvlInfo = getLevelInfo();
  const xp = lvlInfo ? lvlInfo.progressPercent : 0;

  return {
    mastery: Math.round(overallMastery),
    readiness: Math.round(readinessScore),
    consistency: Math.round(consistency),
    revision: Math.round(revision),
    xp: Math.round(xp)
  };
}

/**
 * Calculates pass probability percentage score (0-100).
 */
export function getPassProbability(
  completedMissionCount: number = 0,
  totalMissionCount: number = 0
): number {
  const overallMastery = getOverallMastery();
  if (overallMastery === null) {
    return 0;
  }

  const breakdown = getPredictionBreakdown(completedMissionCount, totalMissionCount);
  
  // Weighted sum: Mastery (40%), Readiness (30%), Consistency (15%), Revision (10%), XP (5%)
  const rawSum = 
    breakdown.mastery * 0.40 +
    breakdown.readiness * 0.30 +
    breakdown.consistency * 0.15 +
    breakdown.revision * 0.10 +
    breakdown.xp * 0.05;

  return Math.max(0, Math.min(100, Math.round(rawSum)));
}

/**
 * Resolves risk level label based on pass probability.
 */
export function getExamRiskLevel(
  completedMissionCount: number = 0,
  totalMissionCount: number = 0
): "High Risk" | "Moderate Risk" | "Low Risk" {
  const prob = getPassProbability(completedMissionCount, totalMissionCount);
  if (getOverallMastery() === null) {
    return "High Risk";
  }
  if (prob < 60) return "High Risk";
  if (prob < 80) return "Moderate Risk";
  return "Low Risk";
}

/**
 * Resolves estimated weeks to ready based on pass probability.
 */
export function getEstimatedWeeksToReady(
  completedMissionCount: number = 0,
  totalMissionCount: number = 0
): number {
  const prob = getPassProbability(completedMissionCount, totalMissionCount);
  if (getOverallMastery() === null) {
    return 12;
  }
  if (prob >= 85) return 0;
  if (prob >= 70) return 2;
  if (prob >= 60) return 4;
  if (prob >= 40) return 8;
  return 12;
}

/**
 * Resolves prediction confidence based on quiz volume.
 */
export function getPredictionConfidence(): number {
  const records = loadMasteryRecords();
  const quizAttemptsCount = Object.values(records).reduce((sum, r) => sum + r.attempts, 0);

  if (quizAttemptsCount >= 10) return 90;
  if (quizAttemptsCount >= 4) return 70;
  if (quizAttemptsCount >= 1) return 40;
  return 10;
}

/**
 * Evaluates the biggest risk factor based on the lowest score.
 */
export function getBiggestRiskFactor(
  completedMissionCount: number = 0,
  totalMissionCount: number = 0
): string {
  const overallMastery = getOverallMastery();
  if (overallMastery === null) {
    return "Low readiness";
  }

  const breakdown = getPredictionBreakdown(completedMissionCount, totalMissionCount);
  const weakAreasCount = getWeakAreas().length;
  const prob = getPassProbability(completedMissionCount, totalMissionCount);

  // If pass probability is high and weak areas are low, biggest risk is None
  if (prob >= 90 && weakAreasCount < 2) {
    return "None";
  }

  const factors = [
    { label: "Low consistency", score: breakdown.consistency },
    { label: "Poor revision compliance", score: breakdown.revision },
    { label: "Low mastery", score: breakdown.mastery },
    { label: "Low readiness", score: breakdown.readiness }
  ];

  // Sort lowest score first
  factors.sort((a, b) => a.score - b.score);
  let biggestRisk = factors[0].label;

  // Override with weak areas if count is >= 3
  if (weakAreasCount >= 3) {
    biggestRisk = "Too many weak areas";
  }

  return biggestRisk;
}

/**
 * Evaluates whether readiness is improving, stable, or declining.
 */
export function getPredictionTrend(): "Improving" | "Stable" | "Declining" {
  if (typeof window === "undefined" || !window.localStorage) {
    return "Stable";
  }
  try {
    const stored = window.localStorage.getItem(HISTORY_KEY);
    if (!stored) return "Stable";
    const history = JSON.parse(stored);
    if (history.length < 2) return "Stable";
    
    const last = history[history.length - 1];
    const prev = history[history.length - 2];
    
    if (last.readinessScore > prev.readinessScore) return "Improving";
    if (last.readinessScore < prev.readinessScore) return "Declining";
    return "Stable";
  } catch (e) {
    return "Stable";
  }
}

/**
 * Saves a prediction snapshot to historical trend tracking logs.
 */
export function updatePredictionHistory(readinessScore: number, passProbability: number): void {
  if (typeof window === "undefined" || !window.localStorage) {
    return;
  }
  const today = getTodayString();
  let history: Array<{ date: string; readinessScore: number; passProbability: number }> = [];
  
  try {
    const stored = window.localStorage.getItem(HISTORY_KEY);
    if (stored) {
      history = JSON.parse(stored);
    }
  } catch (e) {
    console.error("Failed to read history from localStorage:", e);
  }

  const lastEntry = history[history.length - 1];
  if (lastEntry && lastEntry.date === today) {
    lastEntry.readinessScore = readinessScore;
    lastEntry.passProbability = passProbability;
  } else {
    history.push({ date: today, readinessScore, passProbability });
  }

  if (history.length > 30) {
    history = history.slice(history.length - 30);
  }

  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (e) {
    console.error("Failed to write history to localStorage:", e);
  }
}

/**
 * Evaluates performance data and compiles the complete pass prediction parameters.
 * Returns null if no quiz attempts records exist.
 */
export function generatePassPrediction(
  completedMissionCount: number = 0,
  totalMissionCount: number = 0
): PassPrediction | null {
  const overallMastery = getOverallMastery();
  if (overallMastery === null) {
    return null;
  }

  const passProbability = getPassProbability(completedMissionCount, totalMissionCount);
  const predictionConfidence = getPredictionConfidence();
  const riskLevel = getExamRiskLevel(completedMissionCount, totalMissionCount);
  const estimatedWeeksToReady = getEstimatedWeeksToReady(completedMissionCount, totalMissionCount);
  const biggestRiskFactor = getBiggestRiskFactor(completedMissionCount, totalMissionCount);
  
  const readiness = calculateReadiness(completedMissionCount, totalMissionCount);
  const readinessScore = readiness ? readiness.readinessScore : 0;
  const readinessStatus = readiness ? readiness.level : "Not Ready";

  // Update history logs
  updatePredictionHistory(readinessScore, passProbability);

  const trend = getPredictionTrend();

  // Map probability to expected range
  let min = 100;
  let max = 145;
  if (passProbability >= 90) {
    min = 165;
    max = 200;
  } else if (passProbability >= 80) {
    min = 155;
    max = 175;
  } else if (passProbability >= 70) {
    min = 145;
    max = 165;
  } else if (passProbability >= 60) {
    min = 135;
    max = 155;
  }

  return {
    passProbability,
    predictionConfidence,
    expectedScoreRange: { min, max },
    riskLevel,
    readinessStatus,
    estimatedWeeksToReady,
    biggestRiskFactor,
    trend
  };
}
