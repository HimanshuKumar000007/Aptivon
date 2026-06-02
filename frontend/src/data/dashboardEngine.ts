import { supabase } from "../lib/supabase";
import { Subject } from "./types";
import { RoadmapNodeStatus } from "./roadmapNodeGenerator";

export interface TodaysMission {
  position: number;
  subject: Subject | string;
  topic: string;
  estimated_minutes: number;
  xp_reward: number;
  status: RoadmapNodeStatus | string;
}

export interface RoadmapProgress {
  completed: number;
  total: number;
  percentage: number;
  progress: number;
}

/**
 * Validates that the provided userId is defined and non-empty.
 */
function validateUserId(userId: string): void {
  if (!userId || !userId.trim()) {
    throw new Error("Validation Error: userId is required.");
  }
}

/**
 * Fetches the user's currently active roadmap node.
 * Returns null if no active node is found.
 */
export async function getTodaysMission(userId: string): Promise<TodaysMission | null> {
  validateUserId(userId);

  const { data, error } = await supabase
    .from("roadmap_nodes")
    .select("position, subject, topic, estimated_minutes, xp_reward, status")
    .eq("user_id", userId)
    .eq("status", "current")
    .order("position", { ascending: true })
    .limit(1);

  if (error) {
    throw new Error(`Failed to fetch today's mission: ${error.message}`);
  }

  if (!data || data.length === 0) {
    return null;
  }

  const row = data[0];
  return {
    position: row.position,
    subject: row.subject,
    topic: row.topic,
    estimated_minutes: row.estimated_minutes,
    xp_reward: row.xp_reward,
    status: row.status
  };
}

/**
 * Checks if a user currently has an active roadmap node.
 */
export async function hasActiveMission(userId: string): Promise<boolean> {
  validateUserId(userId);

  const { data, error } = await supabase
    .from("roadmap_nodes")
    .select("id")
    .eq("user_id", userId)
    .eq("status", "current")
    .limit(1);

  if (error) {
    throw new Error(`Failed to check active mission status: ${error.message}`);
  }

  return (data?.length ?? 0) > 0;
}

/**
 * Calculates a user's roadmap progress (completed nodes / total nodes).
 */
export async function getRoadmapProgress(userId: string): Promise<RoadmapProgress> {
  validateUserId(userId);

  const { data, error } = await supabase
    .from("roadmap_nodes")
    .select("status")
    .eq("user_id", userId);

  if (error) {
    throw new Error(`Failed to calculate roadmap progress: ${error.message}`);
  }

  const total = data ? data.length : 0;
  if (total === 0) {
    return { completed: 0, total: 0, percentage: 0, progress: 0 };
  }

  const completed = data.filter((node) => node.status === "completed").length;
  const percentage = Math.round((completed / total) * 100);
  const progress = completed / total;

  return {
    completed,
    total,
    percentage,
    progress
  };
}
