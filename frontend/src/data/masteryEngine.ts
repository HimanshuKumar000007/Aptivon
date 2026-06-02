import { scheduleRevision, saveRevisionItem } from "./revisionEngine";

export interface MasteryRecord {
  topic: string;
  subject: string;
  attempts: number;
  correctAnswers: number;
  totalQuestions: number;
  accuracy: number;
  masteryScore: number;
}

const STORAGE_KEY = "aptivon_mastery_records";

/**
 * Loads mastery records from localStorage.
 */
export function loadMasteryRecords(): Record<string, MasteryRecord> {
  if (typeof window === "undefined" || !window.localStorage) {
    return {};
  }
  try {
    const data = window.localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch (e) {
    console.error("Failed to parse mastery records from localStorage:", e);
    return {};
  }
}

/**
 * Saves mastery records to localStorage.
 */
export function saveMasteryRecords(records: Record<string, MasteryRecord>): void {
  if (typeof window === "undefined" || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (e) {
    console.error("Failed to save mastery records to localStorage:", e);
  }
}

/**
 * Record the results of a quiz attempt and update mastery records.
 */
export function recordQuizResult(
  topic: string,
  subject: string,
  correctAnswers: number,
  totalQuestions: number
): void {
  if (!topic || !subject || totalQuestions <= 0) return;

  const records = loadMasteryRecords();
  const key = topic.trim().toLowerCase();
  
  const existing = records[key] || {
    topic,
    subject,
    attempts: 0,
    correctAnswers: 0,
    totalQuestions: 0,
    accuracy: 0,
    masteryScore: 0
  };

  const updatedAttempts = existing.attempts + 1;
  const updatedCorrectAnswers = existing.correctAnswers + correctAnswers;
  const updatedTotalQuestions = existing.totalQuestions + totalQuestions;
  
  const accuracy = Math.round((updatedCorrectAnswers / updatedTotalQuestions) * 100);
  const masteryScore = calculateMastery(updatedCorrectAnswers, updatedTotalQuestions);

  records[key] = {
    topic: existing.topic,
    subject: existing.subject,
    attempts: updatedAttempts,
    correctAnswers: updatedCorrectAnswers,
    totalQuestions: updatedTotalQuestions,
    accuracy,
    masteryScore
  };

  saveMasteryRecords(records);

  // Increment quizzes completed since last diagnostic retest
  if (typeof window !== "undefined" && window.localStorage) {
    const quizzesCount = Number(window.localStorage.getItem("aptivon_quizzes_since_retest") || "0");
    window.localStorage.setItem("aptivon_quizzes_since_retest", String(quizzesCount + 1));
  }

  // Automatically schedule revision for the topic based on new mastery score
  const revision = scheduleRevision(existing.topic, existing.subject, masteryScore);
  saveRevisionItem(revision);
}

/**
 * Calculate mastery percentage score (0-100).
 */
export function calculateMastery(correctAnswers: number, totalQuestions: number): number {
  if (totalQuestions <= 0) return 0;
  return Math.round((correctAnswers / totalQuestions) * 100);
}

/**
 * Get mastery score for a topic. Returns null if there are no attempts.
 */
export function getTopicMastery(topic: string): number | null {
  if (!topic) return null;
  const records = loadMasteryRecords();
  const key = topic.trim().toLowerCase();
  return records[key] ? records[key].masteryScore : null;
}

/**
 * Get mastery score for a subject by averaging its topic scores.
 * Returns null if there are no attempts for any topics under this subject.
 */
export function getSubjectMastery(subject: string): number | null {
  if (!subject) return null;
  
  const records = loadMasteryRecords();
  const lowerSubj = subject.trim().toLowerCase();

  // Find all records belonging to this subject (with case-insensitive & partial matching support)
  const subjectRecords = Object.values(records).filter(r => {
    const s = r.subject.trim().toLowerCase();
    return s.includes(lowerSubj) || lowerSubj.includes(s);
  });

  if (subjectRecords.length === 0) {
    return null;
  }

  const sum = subjectRecords.reduce((acc, r) => acc + r.masteryScore, 0);
  return Math.round(sum / subjectRecords.length);
}

/**
 * Get overall mastery score by averaging subject scores that have data.
 * Returns null if no subjects have attempts yet.
 */
export function getOverallMastery(): number | null {
  const subjects = ["Math", "Reading", "Science", "Social Studies"];
  
  let totalScore = 0;
  let subjectsWithData = 0;

  for (const subj of subjects) {
    const score = getSubjectMastery(subj);
    if (score !== null) {
      totalScore += score;
      subjectsWithData++;
    }
  }

  if (subjectsWithData === 0) {
    return null;
  }

  return Math.round(totalScore / subjectsWithData);
}
