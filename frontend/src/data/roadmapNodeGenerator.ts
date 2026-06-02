import { RoadmapTemplate, Subject } from "./types";

export type RoadmapNodeStatus = "current" | "locked" | "completed";
export type SessionType = "drill" | "review";

export interface GeneratedRoadmapNode {
  position: number;
  subject: Subject;
  topic: string;
  session_type: SessionType;
  status: RoadmapNodeStatus;
  estimated_minutes: number;
  xp_reward: number;
  reason: string;
  mastery_required: number;
}

/**
 * Normalizes roadmap subject to the clean Subject enum.
 */
export function normalizeRoadmapSubject(subject: string): Subject {
  if (!subject) {
    throw new Error("Validation Error: Roadmap subject is missing.");
  }
  const normalized = subject.trim().toUpperCase();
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
  throw new Error(`Validation Error: Unsupported subject "${subject}" during node generation.`);
}

/**
 * Determines the session type from the mission title.
 * Returns "review" if the title contains "mock", "review", or "exam", otherwise "drill".
 */
export function determineSessionType(title: string): SessionType {
  if (!title) return "drill";
  const lower = title.toLowerCase();
  return (lower.includes("mock") || lower.includes("review") || lower.includes("exam")) ? "review" : "drill";
}

/**
 * Determines initial status based on the position (1-indexed).
 * The first node is "current", others are "locked".
 */
export function determineInitialStatus(position: number): RoadmapNodeStatus {
  return position === 1 ? "current" : "locked";
}

/**
 * Creates the explanation reason for the generated node.
 */
export function createRoadmapReason(templateKey: string): string {
  return `Generated from ${templateKey} roadmap`;
}

/**
 * Converts a RoadmapTemplate into an array of database-ready GeneratedRoadmapNode objects.
 */
export function createRoadmapNodes(roadmap: RoadmapTemplate): GeneratedRoadmapNode[] {
  if (!roadmap) {
    throw new Error("Validation Error: RoadmapTemplate is required.");
  }
  if (!roadmap.subject) {
    throw new Error("Validation Error: Roadmap subject is missing.");
  }
  if (!roadmap.level) {
    throw new Error("Validation Error: Roadmap level is missing.");
  }
  if (!roadmap.missions || roadmap.missions.length === 0) {
    throw new Error("Validation Error: Roadmap missions array cannot be empty.");
  }

  const normSubject = normalizeRoadmapSubject(roadmap.subject);
  const normLevel = roadmap.level.trim().toUpperCase();
  const templateKey = `${normLevel}_${normSubject}`;
  const reason = createRoadmapReason(templateKey);

  return roadmap.missions.map((mission, index) => {
    const position = index + 1;
    return {
      position,
      subject: normSubject,
      topic: mission.title,
      session_type: determineSessionType(mission.title),
      status: determineInitialStatus(position),
      estimated_minutes: mission.timeMinutes,
      xp_reward: mission.xp,
      reason,
      mastery_required: 70
    };
  });
}
