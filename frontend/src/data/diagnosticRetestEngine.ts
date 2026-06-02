import { loadMasteryRecords, saveMasteryRecords } from "./masteryEngine";
import { getWeakAreas } from "./weakAreaEngine";
import { scheduleRevision, saveRevisionItem } from "./revisionEngine";
import { QUESTIONS, Question } from "./questions";
import { generatePassPrediction } from "./passPredictionEngine";

// Types
export interface DiagnosticRetestStatus {
  isDue: boolean;
  reason: string;
  weakAreas: string[];
  quizzesCompletedSinceLastRetest: number;
  lastRetestAt: string | null;
  lastRetestScore: number | null;
}

export interface RetestHistoryEntry {
  date: string;
  topics: string[];
  score: number; // overall accuracy in %
  beforeMastery: number; // average mastery of tested topics before retest
  afterMastery: number;  // average mastery of tested topics after retest
  improvementStatus: "Improved" | "Stable" | "Declined";
  masteryGain: number; // difference in average mastery
  passProbabilityGain: number; // difference in pass probability
}

export interface RetestResult {
  totalQuestions: number;
  correctAnswers: number;
  accuracy: number;
  beforeMastery: number;
  afterMastery: number;
  improvementStatus: "Improved" | "Stable" | "Declined";
  masteryGain: number;
  passProbabilityGain: number;
  topicScores: Record<string, { correct: number; total: number; accuracy: number }>;
  masteryUpdates: Record<string, { oldMastery: number; newMastery: number; change: number }>;
}

const HISTORY_KEY = "aptivon_retest_history";
const COUNTER_KEY = "aptivon_quizzes_since_retest";
const LAST_RETEST_DATE_KEY = "aptivon_last_retest_date";
const LAST_RETEST_SCORE_KEY = "aptivon_last_retest_score";

// Helper to get counter
export function getQuizzesSinceLastRetest(): number {
  if (typeof window === "undefined" || !window.localStorage) return 0;
  return Number(window.localStorage.getItem(COUNTER_KEY) || "0");
}

// Helper to reset counter
export function resetQuizzesSinceLastRetest(): void {
  if (typeof window === "undefined" || !window.localStorage) return;
  window.localStorage.setItem(COUNTER_KEY, "0");
}

// Get diagnostic retest status
export function getDiagnosticRetestStatus(): DiagnosticRetestStatus {
  const weak = getWeakAreas();
  const weakTopics = weak.map(w => w.topic);
  
  if (typeof window === "undefined" || !window.localStorage) {
    return {
      isDue: false,
      reason: "No localStorage available",
      weakAreas: [],
      quizzesCompletedSinceLastRetest: 0,
      lastRetestAt: null,
      lastRetestScore: null
    };
  }

  const quizzesCount = getQuizzesSinceLastRetest();
  const lastRetestAt = window.localStorage.getItem(LAST_RETEST_DATE_KEY);
  const lastRetestScoreVal = window.localStorage.getItem(LAST_RETEST_SCORE_KEY);
  const lastRetestScore = lastRetestScoreVal ? Number(lastRetestScoreVal) : null;

  if (weakTopics.length === 0) {
    return {
      isDue: false,
      reason: "No weak areas detected! Excellent work.",
      weakAreas: [],
      quizzesCompletedSinceLastRetest: quizzesCount,
      lastRetestAt,
      lastRetestScore
    };
  }

  // Check scheduling rules
  // 1. Never completed a retest
  if (!lastRetestAt) {
    return {
      isDue: true,
      reason: "Initial evaluation of weak areas is due.",
      weakAreas: weakTopics,
      quizzesCompletedSinceLastRetest: quizzesCount,
      lastRetestAt: null,
      lastRetestScore: null
    };
  }

  // 2. 3+ quizzes completed since last retest
  if (quizzesCount >= 3) {
    return {
      isDue: true,
      reason: `Completed ${quizzesCount} quizzes since last evaluation.`,
      weakAreas: weakTopics,
      quizzesCompletedSinceLastRetest: quizzesCount,
      lastRetestAt,
      lastRetestScore
    };
  }

  // 3. 7+ days elapsed since last retest
  const lastDate = new Date(lastRetestAt);
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - lastDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  if (diffDays >= 7) {
    return {
      isDue: true,
      reason: `It has been ${diffDays} days since your last evaluation.`,
      weakAreas: weakTopics,
      quizzesCompletedSinceLastRetest: quizzesCount,
      lastRetestAt,
      lastRetestScore
    };
  }

  return {
    isDue: false,
    reason: "Your weak area re-evaluation is up to date.",
    weakAreas: weakTopics,
    quizzesCompletedSinceLastRetest: quizzesCount,
    lastRetestAt,
    lastRetestScore
  };
}

// Generate questions for diagnostic retest
export function generateRetestQuestions(): any[] {
  const weak = getWeakAreas();
  // Select up to 3 weak areas, weakest first
  const testTopics = weak.slice(0, 3).map(w => w.topic);
  
  if (testTopics.length === 0) return [];

  const questionsList: any[] = [];
  let questionIdCounter = 10000;

  for (const topic of testTopics) {
    const lowerTopic = topic.trim().toLowerCase();
    
    // Find matching topic in QUESTIONS database
    const matchKey = Object.keys(QUESTIONS).find(
      key => key.toLowerCase() === lowerTopic
    );
    
    let topicPool: Question[] = [];
    if (matchKey && QUESTIONS[matchKey]) {
      topicPool = QUESTIONS[matchKey];
    }

    let selectedQuestions: Question[] = [];
    if (topicPool.length >= 2) {
      selectedQuestions = topicPool.slice(0, 2);
    } else if (topicPool.length === 1) {
      selectedQuestions = [topicPool[0]];
    }

    // If less than 2, generate high-quality fallback questions
    if (selectedQuestions.length < 2) {
      const fallbackQuestions: Question[] = [
        {
          id: `fb_${lowerTopic.replace(/\s+/g, '_')}_1`,
          topic,
          question: `Which of the following describes the key principle of ${topic}?`,
          options: [
            "Practical application and foundational conceptual understanding",
            "Memorizing answers without learning the underlying context",
            "Leaving questions blank and skipping assignments",
            "Ignoring instructor explanations and feedback"
          ],
          correctAnswer: "Practical application and foundational conceptual understanding",
          explanation: `To master ${topic}, you need to focus on foundational conceptual understanding and practical application.`
        },
        {
          id: `fb_${lowerTopic.replace(/\s+/g, '_')}_2`,
          topic,
          question: `What is the most recommended approach to resolve weaknesses in ${topic}?`,
          options: [
            "Active recall, reviewing mistakes, and practice questions",
            "Ignoring the topic entirely and hoping it doesn't appear on tests",
            "Cramming the night before an exam without structured support",
            "Deleting study logs and starting an unrelated subject"
          ],
          correctAnswer: "Active recall, reviewing mistakes, and practice questions",
          explanation: "Research shows active recall and reviewing incorrect responses is key to developing subject competence."
        }
      ];
      selectedQuestions = selectedQuestions.concat(fallbackQuestions).slice(0, 2);
    }

    // Convert to Dashboard's QuizQuestion format
    for (const q of selectedQuestions) {
      const correctIdx = q.options.indexOf(q.correctAnswer);
      const correctIndex = correctIdx !== -1 ? correctIdx : 0;
      
      questionsList.push({
        id: questionIdCounter++,
        question: q.question,
        options: q.options,
        correct: correctIndex,
        explanation: q.explanation,
        topic: q.topic // store the original topic for performance mapping
      });
    }
  }

  return questionsList;
}

// Record retest results
export function recordRetestResult(answers: { topic: string; isCorrect: boolean }[]): RetestResult {
  const masteryRecords = loadMasteryRecords();
  
  // Calculate pass probability before updates
  let beforePassProb = 0;
  const rawRoadmap = typeof window !== "undefined" && window.localStorage ? window.localStorage.getItem("aptivon_roadmap_progress") : null;
  let compMissions = 0;
  let totMissions = 0;
  if (rawRoadmap) {
    try {
      const parsed = JSON.parse(rawRoadmap);
      compMissions = parsed.completed || 0;
      totMissions = parsed.total || 0;
    } catch(e) {}
  }
  const beforePred = generatePassPrediction(compMissions, totMissions);
  beforePassProb = beforePred ? beforePred.passProbability : 0;

  // Group answers by topic
  const topicStats: Record<string, { correct: number; total: number }> = {};
  for (const ans of answers) {
    if (!topicStats[ans.topic]) {
      topicStats[ans.topic] = { correct: 0, total: 0 };
    }
    topicStats[ans.topic].total++;
    if (ans.isCorrect) {
      topicStats[ans.topic].correct++;
    }
  }

  const topicScores: Record<string, { correct: number; total: number; accuracy: number }> = {};
  const masteryUpdates: Record<string, { oldMastery: number; newMastery: number; change: number }> = {};

  let sumBeforeMastery = 0;
  let sumAfterMastery = 0;
  let topicCount = 0;

  for (const [topic, stats] of Object.entries(topicStats)) {
    const accuracy = Math.round((stats.correct / stats.total) * 100);
    topicScores[topic] = {
      correct: stats.correct,
      total: stats.total,
      accuracy
    };

    const key = topic.trim().toLowerCase();
    const currentRecord = masteryRecords[key];
    const oldMastery = currentRecord ? currentRecord.masteryScore : 0;

    // Apply capped mastery adjustment rules:
    // 80-100% -> +5
    // 70-79% -> +3
    // 50-69% -> 0
    // 30-49% -> -3
    // 0-29% -> -5
    let change = 0;
    if (accuracy >= 80) {
      change = 5;
    } else if (accuracy >= 70) {
      change = 3;
    } else if (accuracy >= 50) {
      change = 0;
    } else if (accuracy >= 30) {
      change = -3;
    } else {
      change = -5;
    }

    const newMastery = Math.min(100, Math.max(0, oldMastery + change));
    masteryUpdates[topic] = {
      oldMastery,
      newMastery,
      change
    };

    sumBeforeMastery += oldMastery;
    sumAfterMastery += newMastery;
    topicCount++;

    // Save updated record
    if (currentRecord) {
      masteryRecords[key] = {
        ...currentRecord,
        masteryScore: newMastery
      };
    } else {
      masteryRecords[key] = {
        topic,
        subject: "Math", // default fallback
        attempts: 1,
        correctAnswers: stats.correct,
        totalQuestions: stats.total,
        accuracy,
        masteryScore: newMastery
      };
    }

    // Schedule revision based on new score
    const revision = scheduleRevision(topic, currentRecord?.subject || "Math", newMastery);
    saveRevisionItem(revision);
  }

  saveMasteryRecords(masteryRecords);

  const beforeMastery = topicCount > 0 ? Math.round(sumBeforeMastery / topicCount) : 0;
  const afterMastery = topicCount > 0 ? Math.round(sumAfterMastery / topicCount) : 0;
  const masteryGain = afterMastery - beforeMastery;

  let improvementStatus: "Improved" | "Stable" | "Declined" = "Stable";
  if (afterMastery > beforeMastery) {
    improvementStatus = "Improved";
  } else if (afterMastery < beforeMastery) {
    improvementStatus = "Declined";
  }

  // Calculate pass probability after updates
  const afterPred = generatePassPrediction(compMissions, totMissions);
  const afterPassProb = afterPred ? afterPred.passProbability : 0;
  const passProbabilityGain = afterPassProb - beforePassProb;

  // Calculate overall accuracy
  const totalQuestions = answers.length;
  const correctAnswers = answers.filter(a => a.isCorrect).length;
  const accuracy = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;

  // History details
  const historyEntry: RetestHistoryEntry = {
    date: new Date().toISOString(),
    topics: Object.keys(topicStats),
    score: accuracy,
    beforeMastery,
    afterMastery,
    improvementStatus,
    masteryGain,
    passProbabilityGain
  };

  // Save history to localStorage
  if (typeof window !== "undefined" && window.localStorage) {
    const existingHistoryRaw = window.localStorage.getItem(HISTORY_KEY);
    const history = existingHistoryRaw ? JSON.parse(existingHistoryRaw) : [];
    history.push(historyEntry);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history));

    window.localStorage.setItem(LAST_RETEST_DATE_KEY, historyEntry.date);
    window.localStorage.setItem(LAST_RETEST_SCORE_KEY, String(accuracy));
    
    // Reset quizzes counter
    resetQuizzesSinceLastRetest();
  }

  return {
    totalQuestions,
    correctAnswers,
    accuracy,
    beforeMastery,
    afterMastery,
    improvementStatus,
    masteryGain,
    passProbabilityGain,
    topicScores,
    masteryUpdates
  };
}

// Get history list
export function getRetestHistory(): RetestHistoryEntry[] {
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch(e) {
    console.error("Failed to parse retest history:", e);
    return [];
  }
}

// Reset state
export function resetRetestState(): void {
  if (typeof window === "undefined" || !window.localStorage) return;
  window.localStorage.removeItem(HISTORY_KEY);
  window.localStorage.removeItem(LAST_RETEST_DATE_KEY);
  window.localStorage.removeItem(LAST_RETEST_SCORE_KEY);
  resetQuizzesSinceLastRetest();
}
