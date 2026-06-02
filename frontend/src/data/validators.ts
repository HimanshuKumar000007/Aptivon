import { RoadmapTemplate } from "./types";

/**
 * Validates a RoadmapTemplate at runtime.
 * Throws developer-friendly errors if any validation rules are violated.
 * 
 * @param key The key of the template being validated (for error reporting)
 * @param template The RoadmapTemplate object to validate
 */
export function validateRoadmapTemplate(key: string, template: RoadmapTemplate): void {
  if (!template) {
    throw new Error(`Validation Error [${key}]: Template is null or undefined.`);
  }
  if (!template.examType || !template.examType.trim()) {
    throw new Error(`Validation Error [${key}]: examType must be defined and non-empty.`);
  }
  if (!template.phase || !template.phase.trim()) {
    throw new Error(`Validation Error [${key}]: phase must be defined and non-empty.`);
  }
  if (!template.subject) {
    throw new Error(`Validation Error [${key}]: subject must be defined.`);
  }
  if (!template.level) {
    throw new Error(`Validation Error [${key}]: level must be defined.`);
  }
  if (typeof template.estimatedWeeks !== "number" || template.estimatedWeeks <= 0) {
    throw new Error(`Validation Error [${key}]: estimatedWeeks must be a number greater than 0.`);
  }
  if (!template.missions || !Array.isArray(template.missions) || template.missions.length === 0) {
    throw new Error(`Validation Error [${key}]: missions must be a non-empty array.`);
  }

  const missionIds = new Set<string>();

  for (let idx = 0; idx < template.missions.length; idx++) {
    const mission = template.missions[idx];
    const missionRef = `Mission at index ${idx} (ID: ${mission.id || "unknown"})`;

    if (!mission.id || !mission.id.trim()) {
      throw new Error(`Validation Error [${key}]: ${missionRef} is missing a valid id.`);
    }

    if (missionIds.has(mission.id)) {
      throw new Error(`Validation Error [${key}]: Duplicate mission id detected: "${mission.id}".`);
    }
    missionIds.add(mission.id);

    if (!mission.title || !mission.title.trim()) {
      throw new Error(`Validation Error [${key}] [${missionRef}]: title must be defined and non-empty.`);
    }

    if (!Array.isArray(mission.topics) || mission.topics.length === 0) {
      throw new Error(`Validation Error [${key}] [${missionRef}]: topics must be a non-empty string array.`);
    }
    
    for (let tIdx = 0; tIdx < mission.topics.length; tIdx++) {
      const topic = mission.topics[tIdx];
      if (typeof topic !== "string" || !topic.trim()) {
        throw new Error(`Validation Error [${key}] [${missionRef}]: topic at index ${tIdx} must be a non-empty string.`);
      }
    }

    if (mission.difficulty !== "Easy" && mission.difficulty !== "Medium" && mission.difficulty !== "Hard") {
      throw new Error(`Validation Error [${key}] [${missionRef}]: difficulty must be "Easy", "Medium", or "Hard".`);
    }

    if (typeof mission.timeMinutes !== "number" || mission.timeMinutes <= 0) {
      throw new Error(`Validation Error [${key}] [${missionRef}]: timeMinutes must be a number greater than 0.`);
    }

    if (typeof mission.xp !== "number" || mission.xp < 0) {
      throw new Error(`Validation Error [${key}] [${missionRef}]: xp must be a number greater than or equal to 0.`);
    }

    if (!mission.unlocksNext || !mission.unlocksNext.trim()) {
      throw new Error(`Validation Error [${key}] [${missionRef}]: unlocksNext must be defined and non-empty.`);
    }

    if (!mission.description || !mission.description.trim()) {
      throw new Error(`Validation Error [${key}] [${missionRef}]: description must be defined and non-empty.`);
    }
  }
}
