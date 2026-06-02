import { loadMasteryRecords } from "./masteryEngine";
import { getWeakAreas, getStrongAreas } from "./weakAreaEngine";
import { generateRecommendations, getRecoveryPlan } from "./adaptiveEngine";
import { generateRoadmapAdjustments } from "./roadmapAdjustmentEngine";

export interface CoachMessage {
  title: string;
  message: string;
  focusTopic: string | null;
  priority: "high" | "medium" | "low";
}

export interface DailyFocus {
  focusTopic: string;
  reason: string;
  priority: "high" | "medium" | "low";
}

export interface WeeklyAdvice {
  focus: string;
  sessions: number;
  expectedReadinessGain: number;
  advice: string;
}

export interface CoachingInsight {
  type: "warning" | "success" | "focus";
  message: string;
}

/**
 * Returns the expected readiness score gain based on current mastery score.
 */
function getExpectedGain(mastery: number): number {
  if (mastery < 40) return 5;
  if (mastery <= 59) return 3;
  if (mastery <= 79) return 2;
  return 0;
}

/**
 * Determines the single most important topic for today's study session.
 */
export function generateDailyFocus(): DailyFocus | null {
  const recs = generateRecommendations();
  if (recs.length === 0) return null;
  const weakest = recs[0];

  return {
    focusTopic: weakest.topic,
    reason: weakest.reason,
    priority: weakest.priority === "none" ? "low" : weakest.priority
  };
}

/**
 * Generates coaching message based on current readiness score.
 */
export function generateCoachMessage(readinessScore: number, passProbability?: number): CoachMessage {
  const recs = generateRecommendations();
  const focusTopic = recs.length > 0 ? recs[0].topic : null;

  let message = "";
  if (passProbability !== undefined) {
    if (passProbability < 60) {
      message = "Your current trajectory suggests additional preparation is needed.";
    } else if (passProbability <= 79) {
      message = "You are approaching GED readiness. Focus on weak areas.";
    } else {
      message = "You are on track to pass the GED if current performance continues.";
    }
  } else {
    if (readinessScore < 40) {
      message = "Focus on your weakest topics first. Completing 3 study sessions this week can significantly improve your readiness.";
    } else if (readinessScore <= 59) {
      message = "Your fundamentals are improving. Continue working on weak areas and complete recovery sessions.";
    } else if (readinessScore <= 79) {
      message = "Most skills are developing well. Focus on remaining weak topics and continue regular practice.";
    } else {
      message = "You are performing strongly across subjects. Continue reviewing and maintain consistency.";
    }
  }

  if (readinessScore < 40) {
    return {
      title: "Let's Build Your Foundation",
      message,
      focusTopic,
      priority: "high"
    };
  } else if (readinessScore <= 59) {
    return {
      title: "You're Making Progress",
      message,
      focusTopic,
      priority: "medium"
    };
  } else if (readinessScore <= 79) {
    return {
      title: "You're Almost Ready",
      message,
      focusTopic,
      priority: "low"
    };
  } else {
    return {
      title: "Exam Ready",
      message,
      focusTopic,
      priority: "low"
    };
  }
}

/**
 * Returns a random motivational message.
 */
export function generateMotivationMessage(): string {
  const quotes = [
    "Small daily improvements create big results.",
    "Consistency beats intensity.",
    "Every completed mission increases readiness.",
    "Progress compounds."
  ];
  const idx = Math.floor(Math.random() * quotes.length);
  return quotes[idx];
}

/**
 * Generates weekly study advice, estimated sessions, and expected readiness score gain.
 */
export function generateWeeklyAdvice(readinessScore: number): WeeklyAdvice | null {
  const recs = generateRecommendations();
  if (recs.length === 0) return null;
  const weakest = recs[0];

  const gain = getExpectedGain(weakest.mastery);
  
  return {
    focus: weakest.topic,
    sessions: weakest.estimatedRecoverySessions,
    expectedReadinessGain: gain,
    advice: `Spend this week improving ${weakest.topic}. Resolving this weak area will significantly impact your readiness score.`
  };
}

import { getLevelInfo, getAchievementCompletion } from "./gamificationEngine";

/**
 * Compiles specific success, warning, and focus-related coaching insights.
 */
export function generateInsights(): CoachingInsight[] {
  const insights: CoachingInsight[] = [];

  // Add gamification insights
  try {
    const levelInfo = getLevelInfo();
    if (levelInfo.currentLevel > 1) {
      insights.push({
        type: "success",
        message: `You've reached Level ${levelInfo.currentLevel}. Keep building momentum.`
      });
    }

    const completion = getAchievementCompletion();
    if (completion.unlocked > 0) {
      insights.push({
        type: "success",
        message: `Unlocked ${completion.unlocked}/${completion.total} achievements (${completion.percentage}%).`
      });
    }
  } catch (e) {
    console.error("Failed to append gamification coaching insights:", e);
  }

  // Add exam simulation insights
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const storedSims = window.localStorage.getItem("aptivon_exam_simulations");
      if (storedSims) {
        const sims = JSON.parse(storedSims).filter((s: any) => s.completedAt);
        if (sims.length > 0) {
          sims.sort((a: any, b: any) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
          const latestSim = sims[0];
          if (!latestSim.passed) {
            insights.push({
              type: "warning",
              message: "Focus on your weakest subject before attempting another simulation."
            });
          } else if (latestSim.score > 170) {
            insights.push({
              type: "success",
              message: "You are performing above the GED passing benchmark."
            });
          } else {
            insights.push({
              type: "success",
              message: "You are demonstrating GED-level performance."
            });
          }
        }
      }
    }
  } catch (e) {
    console.error("Failed to append simulation insights:", e);
  }

  // Add roadmap adjustments insights
  try {
    const adjustments = generateRoadmapAdjustments();
    
    // Recovery alerts
    const recoveryAdjs = adjustments.filter(a => a.action === "insert_recovery").slice(0, 2);
    for (const adj of recoveryAdjs) {
      insights.push({
        type: "warning",
        message: `${adj.topic} requires immediate attention before advancing.`
      });
    }

    // Mastered alerts
    const masteredAdjs = adjustments.filter(a => a.action === "mark_mastered").slice(0, 2);
    for (const adj of masteredAdjs) {
      insights.push({
        type: "success",
        message: `Excellent work. ${adj.topic} is now considered mastered.`
      });
    }

    // Revision reduction alerts
    const reductionAdjs = adjustments.filter(a => a.action === "reduce_revision").slice(0, 2);
    for (const adj of reductionAdjs) {
      insights.push({
        type: "success",
        message: `Your recent improvement in ${adj.topic} reduced revision requirements.`
      });
    }
  } catch (e) {
    console.error("Failed to append roadmap adjustment insights:", e);
  }

  const records = loadMasteryRecords();
  if (Object.keys(records).length === 0) {
    return insights;
  }

  // 1. Warning insights: for topics with mastery < 40 (max 2)
  const criticalTopics = Object.values(records)
    .filter(r => r.masteryScore < 40)
    .sort((a, b) => a.masteryScore - b.masteryScore)
    .slice(0, 2);

  for (const record of criticalTopics) {
    insights.push({
      type: "warning",
      message: `Your ${record.topic} mastery is below 40%. Review this topic before moving forward.`
    });
  }

  // 2. Success insights: for topics with mastery >= 80 (max 2)
  const strongTopics = Object.values(records)
    .filter(r => r.masteryScore >= 80)
    .sort((a, b) => b.masteryScore - a.masteryScore)
    .slice(0, 2);

  for (const record of strongTopics) {
    insights.push({
      type: "success",
      message: `${record.topic} reached ${record.masteryScore}%. Great job maintaining strong performance.`
    });
  }

  // 3. Focus insights: for weakest overall topic (if mastery < 80)
  const sortedRecs = generateRecommendations();
  if (sortedRecs.length > 0 && sortedRecs[0].mastery < 80) {
    const weakest = sortedRecs[0];
    const gain = getExpectedGain(weakest.mastery);
    insights.push({
      type: "focus",
      message: `Improving ${weakest.topic} could increase readiness by approximately ${gain}%.`
    });
  }

  return insights;
}
