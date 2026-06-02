export type ExamType =
  | "GED"
  | "SAT"
  | "ACT"
  | "GRE"
  | "IELTS"
  | "TOEFL"
  | "UPSC"
  | "SSC"
  | "BANKING"
  | string;

export type LearningLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

export type Subject = "MATH" | "READING" | "SCIENCE" | "SOCIAL";

export type Difficulty = "Easy" | "Medium" | "Hard";

export interface MissionTemplate {
  id: string;
  title: string;
  topics: string[];
  difficulty: Difficulty;
  timeMinutes: number;
  xp: number;
  unlocksNext: string;
  description: string;
}

export interface RoadmapTemplate {
  examType: ExamType;
  phase: string;
  subject: Subject;
  level: LearningLevel;
  estimatedWeeks: number;
  missions: MissionTemplate[];
}
