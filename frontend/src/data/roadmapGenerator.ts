import { RoadmapTemplate, LearningLevel, Subject } from "./types";
import { getRoadmapTemplate, RoadmapTemplateKey } from "./roadmapTemplates";

export interface RoadmapGenerationInput {
  level: string;
  weakestSubject: string;
}

// Map structured level + subject to template keys
const TEMPLATE_MAP: Record<LearningLevel, Record<Subject, RoadmapTemplateKey>> = {
  BEGINNER: {
    MATH: "BEGINNER_MATH",
    READING: "BEGINNER_READING",
    SCIENCE: "BEGINNER_SCIENCE",
    SOCIAL: "BEGINNER_SOCIAL"
  },
  INTERMEDIATE: {
    MATH: "INTERMEDIATE_MATH",
    READING: "INTERMEDIATE_READING",
    SCIENCE: "INTERMEDIATE_SCIENCE",
    SOCIAL: "INTERMEDIATE_SOCIAL"
  },
  ADVANCED: {
    MATH: "ADVANCED_MATH",
    READING: "ADVANCED_READING",
    SCIENCE: "ADVANCED_SCIENCE",
    SOCIAL: "ADVANCED_SOCIAL"
  }
};

/**
 * Normalizes input string to a valid LearningLevel.
 * Throws a developer-friendly error if the input cannot be mapped.
 */
export function normalizeLevel(level: string): LearningLevel {
  if (!level) {
    throw new Error(`Unsupported level: ${level}`);
  }
  const normalized = level.trim().toUpperCase();
  if (normalized === "BEGINNER" || normalized === "INTERMEDIATE" || normalized === "ADVANCED") {
    return normalized as LearningLevel;
  }
  throw new Error(`Unsupported level: ${level}`);
}

/**
 * Normalizes input string to a valid Subject.
 * Throws a developer-friendly error if the input cannot be mapped.
 */
export function normalizeSubject(subject: string): Subject {
  if (!subject) {
    throw new Error(`Unsupported subject: ${subject}`);
  }
  const normalized = subject.trim().toUpperCase();
  
  // Direct match or common aliases mapping
  if (normalized === "MATH" || normalized === "MATHEMATICS" || normalized === "MATHEMATICAL REASONING") {
    return "MATH";
  }
  if (
    normalized === "READING" ||
    normalized === "LANGUAGE ARTS" ||
    normalized === "READING & WRITING" ||
    normalized === "REASONING THROUGH LANGUAGE ARTS"
  ) {
    return "READING";
  }
  if (normalized === "SCIENCE") {
    return "SCIENCE";
  }
  if (normalized === "SOCIAL" || normalized === "SOCIAL STUDIES") {
    return "SOCIAL";
  }
  
  throw new Error(`Unsupported subject: ${subject}`);
}

/**
 * Resolves the correct template key from Normalized Level & Subject.
 */
export function resolveTemplateKey(level: LearningLevel, subject: Subject): RoadmapTemplateKey {
  const levelMap = TEMPLATE_MAP[level];
  if (!levelMap) {
    throw new Error("Template not found");
  }
  const templateKey = levelMap[subject];
  if (!templateKey) {
    throw new Error("Template not found");
  }
  return templateKey;
}

/**
 * Generates the complete RoadmapTemplate object based on the level and subject input.
 */
export function generateRoadmap(input: RoadmapGenerationInput): RoadmapTemplate {
  if (!input) {
    throw new Error("Input is required for roadmap generation");
  }
  const level = normalizeLevel(input.level);
  const subject = normalizeSubject(input.weakestSubject);
  const templateKey = resolveTemplateKey(level, subject);
  
  try {
    return getRoadmapTemplate(templateKey);
  } catch (error) {
    throw new Error(`Template not found for ${level}_${subject}`);
  }
}
