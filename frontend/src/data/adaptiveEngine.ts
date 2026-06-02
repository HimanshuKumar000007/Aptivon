import { loadMasteryRecords } from "./masteryEngine";

export interface StudyRecommendation {
  topic: string;
  mastery: number;
  priority: "high" | "medium" | "low" | "none";
  recommendedAction: string;
  estimatedRecoverySessions: number;
  reason: string;
  confidence: number;
  lastRecommendedAt?: string;
}

/**
 * Generates a study recommendation for a single topic based on its mastery score.
 */
export function generateRecommendation(topic: string, mastery: number): StudyRecommendation {
  let priority: "high" | "medium" | "low" | "none" = "low";
  let recommendedAction = "";
  let estimatedRecoverySessions = 0;
  let reason = "";

  if (mastery <= 39) {
    priority = "high";
    recommendedAction = "Review Lesson, Retake Quiz, Extra Practice";
    estimatedRecoverySessions = 3;
    reason = "Mastery below 40%";
  } else if (mastery <= 59) {
    priority = "medium";
    recommendedAction = "Review Weak Concepts & Practice Questions";
    estimatedRecoverySessions = 2;
    reason = "Mastery below target threshold";
  } else if (mastery <= 79) {
    priority = "low";
    recommendedAction = "Continue Learning Path";
    estimatedRecoverySessions = 1;
    reason = "Mastery approaching target";
  } else {
    priority = "none";
    recommendedAction = "Maintain Strength";
    estimatedRecoverySessions = 0;
    reason = "Mastery target achieved";
  }

  const confidence = 100 - mastery;
  const lastRecommendedAt = new Date().toISOString();

  return {
    topic,
    mastery,
    priority,
    recommendedAction,
    estimatedRecoverySessions,
    reason,
    confidence,
    lastRecommendedAt
  };
}

/**
 * Generates study recommendations for all topics that have quiz data,
 * excluding topics that have already achieved full mastery ("none" priority).
 * Sorted by priority (High -> Medium -> Low) and then by mastery ascending (weakest first).
 */
export function generateRecommendations(): StudyRecommendation[] {
  const records = loadMasteryRecords();
  const recs: StudyRecommendation[] = [];

  for (const record of Object.values(records)) {
    const rec = generateRecommendation(record.topic, record.masteryScore);
    if (rec.priority !== "none") {
      recs.push(rec);
    }
  }

  // Helper to map priority value for sorting weights
  const getPriorityWeight = (priority: string) => {
    if (priority === "high") return 3;
    if (priority === "medium") return 2;
    if (priority === "low") return 1;
    return 0;
  };

  // Sort highest priority first, then weakest mastery first
  return recs.sort((a, b) => {
    const weightDiff = getPriorityWeight(b.priority) - getPriorityWeight(a.priority);
    if (weightDiff !== 0) return weightDiff;
    return a.mastery - b.mastery;
  });
}

/**
 * Returns the single most important topic to improve (the weakest topic).
 * Returns null if no records exist.
 */
export function getRecommendedTopic(): { topic: string; mastery: number } | null {
  const sortedRecs = generateRecommendations();
  if (sortedRecs.length === 0) return null;
  return {
    topic: sortedRecs[0].topic,
    mastery: sortedRecs[0].mastery
  };
}

/**
 * Returns overall study priority (HIGH, MEDIUM, LOW) based on overall average mastery.
 */
export function getStudyPriority(overallMastery: number | null): "HIGH" | "MEDIUM" | "LOW" {
  if (overallMastery === null) return "LOW";
  if (overallMastery < 60) return "HIGH";
  if (overallMastery < 80) return "MEDIUM";
  return "LOW";
}

/**
 * Formulates a recovery plan for the weakest topic.
 * Returns null if no topics require recovery (all have >= 80% mastery or no records exist).
 */
export function getRecoveryPlan(): { focusTopic: string; sessions: number; reason: string } | null {
  const sortedRecs = generateRecommendations();
  if (sortedRecs.length === 0) return null;
  const weakest = sortedRecs[0];
  
  return {
    focusTopic: weakest.topic,
    sessions: weakest.estimatedRecoverySessions,
    reason: weakest.reason
  };
}
