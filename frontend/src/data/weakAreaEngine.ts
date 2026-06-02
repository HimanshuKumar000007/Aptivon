import { loadMasteryRecords, getSubjectMastery } from "./masteryEngine";

export interface TopicAnalysis {
  topic: string;
  mastery: number;
  category: "weak" | "average" | "strong";
  riskLevel: "high" | "medium" | "low";
}

export interface SubjectAnalysis {
  subject: string;
  mastery: number;
}

/**
 * Categorizes a topic and assigns a risk level based on its mastery score.
 */
export function analyzeTopic(topic: string, mastery: number): TopicAnalysis {
  let category: "weak" | "average" | "strong" = "average";
  let riskLevel: "high" | "medium" | "low" = "low";

  if (mastery <= 59) {
    category = "weak";
    riskLevel = mastery <= 39 ? "high" : "medium";
  } else if (mastery >= 80) {
    category = "strong";
    riskLevel = "low";
  } else {
    // 60 - 79
    category = "average";
    riskLevel = "low";
  }

  return {
    topic,
    mastery,
    category,
    riskLevel
  };
}

/**
 * Gets all weak topics (mastery <= 59), sorted weakest first (ascending).
 */
export function getWeakAreas(): TopicAnalysis[] {
  const records = loadMasteryRecords();
  const analyses: TopicAnalysis[] = [];

  for (const record of Object.values(records)) {
    const analysis = analyzeTopic(record.topic, record.masteryScore);
    if (analysis.category === "weak") {
      analyses.push(analysis);
    }
  }

  // Sort ascending: weakest first
  return analyses.sort((a, b) => a.mastery - b.mastery);
}

/**
 * Gets all strong topics (mastery >= 80), sorted strongest first (descending).
 */
export function getStrongAreas(): TopicAnalysis[] {
  const records = loadMasteryRecords();
  const analyses: TopicAnalysis[] = [];

  for (const record of Object.values(records)) {
    const analysis = analyzeTopic(record.topic, record.masteryScore);
    if (analysis.category === "strong") {
      analyses.push(analysis);
    }
  }

  // Sort descending: strongest first
  return analyses.sort((a, b) => b.mastery - a.mastery);
}

/**
 * Gets the top 3 weakest topics for prioritised improvements.
 */
export function getImprovementPriority(): TopicAnalysis[] {
  return getWeakAreas().slice(0, 3);
}

/**
 * Identifies weak subjects (average subject score < 60) among attempted subjects.
 * Sorted weakest first (ascending).
 */
export function getWeakSubjects(): SubjectAnalysis[] {
  const subjects = ["Math", "Reading", "Science", "Social Studies"];
  const analyses: SubjectAnalysis[] = [];

  for (const subj of subjects) {
    const mastery = getSubjectMastery(subj);
    // Exclude unattempted subjects (which return null)
    if (mastery !== null && mastery < 60) {
      analyses.push({
        subject: subj,
        mastery
      });
    }
  }

  // Sort ascending: weakest first
  return analyses.sort((a, b) => a.mastery - b.mastery);
}
