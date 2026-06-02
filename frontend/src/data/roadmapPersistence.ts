import { supabase } from "../lib/supabase";
import { GeneratedRoadmapNode } from "./roadmapNodeGenerator";

export interface SaveRoadmapInput {
  userId: string;
  nodes: GeneratedRoadmapNode[];
}

/**
 * Helper to map GeneratedRoadmapNode objects to database row formats.
 */
function mapNodesToDbRows(userId: string, nodes: GeneratedRoadmapNode[]) {
  const timestamp = new Date().toISOString();
  return nodes.map((node) => ({
    user_id: userId,
    position: node.position,
    subject: node.subject,
    topic: node.topic,
    session_type: node.session_type,
    status: node.status,
    estimated_minutes: node.estimated_minutes,
    xp_reward: node.xp_reward,
    points_gain: 0,
    reason: node.reason,
    mastery_required: node.mastery_required,
    unlocked_at: node.status === "current" ? timestamp : null,
    completed_at: null,
    created_at: timestamp
  }));
}

/**
 * Checks if a user already has roadmap nodes persisted in Supabase.
 */
export async function userHasRoadmap(userId: string): Promise<boolean> {
  if (!userId || !userId.trim()) {
    throw new Error("Validation Error: userId is required.");
  }

  const { data, error } = await supabase
    .from("roadmap_nodes")
    .select("id")
    .eq("user_id", userId)
    .limit(1);

  if (error) {
    throw new Error(`Failed to check roadmap existence: ${error.message}`);
  }

  return data && data.length > 0;
}

/**
 * Deletes all roadmap nodes for a user from Supabase.
 */
export async function deleteUserRoadmapNodes(userId: string): Promise<void> {
  if (!userId || !userId.trim()) {
    throw new Error("Validation Error: userId is required.");
  }

  const { error } = await supabase
    .from("roadmap_nodes")
    .delete()
    .eq("user_id", userId);

  if (error) {
    throw new Error(`Failed to delete roadmap nodes: ${error.message}`);
  }
}

/**
 * Saves roadmap nodes for the first time.
 * Throws an error if nodes already exist.
 */
export async function saveRoadmapNodes(input: SaveRoadmapInput): Promise<void> {
  if (!input) {
    throw new Error("Validation Error: Input is required.");
  }
  const { userId, nodes } = input;
  if (!userId || !userId.trim()) {
    throw new Error("Validation Error: userId is required.");
  }
  if (!nodes || nodes.length === 0) {
    throw new Error("Validation Error: nodes array must not be empty.");
  }

  const exists = await userHasRoadmap(userId);
  if (exists) {
    throw new Error("User already has a roadmap.");
  }

  const dbRows = mapNodesToDbRows(userId, nodes);
  const { error } = await supabase.from("roadmap_nodes").insert(dbRows);

  if (error) {
    throw new Error(`Failed to save roadmap: ${error.message}`);
  }
}

/**
 * Replaces a user's roadmap nodes with a new set (deletes existing and inserts new).
 */
export async function replaceRoadmapNodes(input: SaveRoadmapInput): Promise<void> {
  if (!input) {
    throw new Error("Validation Error: Input is required.");
  }
  const { userId, nodes } = input;
  if (!userId || !userId.trim()) {
    throw new Error("Validation Error: userId is required.");
  }
  if (!nodes || nodes.length === 0) {
    throw new Error("Validation Error: nodes array must not be empty.");
  }

  // Delete existing nodes first to enforce transaction-like safety
  await deleteUserRoadmapNodes(userId);

  const dbRows = mapNodesToDbRows(userId, nodes);
  const { error } = await supabase.from("roadmap_nodes").insert(dbRows);

  if (error) {
    throw new Error(`Failed to replace roadmap: ${error.message}`);
  }
}

/**
 * Fetches persisted roadmap nodes for a user from the Supabase roadmap_nodes table.
 * Results are ordered by position ascending.
 */
export async function getUserRoadmapNodes(userId: string): Promise<GeneratedRoadmapNode[]> {
  if (!userId || !userId.trim()) {
    throw new Error("Validation Error: userId is required.");
  }

  const { data, error } = await supabase
    .from("roadmap_nodes")
    .select("position, subject, topic, session_type, status, estimated_minutes, xp_reward, reason, mastery_required")
    .eq("user_id", userId)
    .order("position", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch roadmap nodes: ${error.message}`);
  }

  return (data || []) as GeneratedRoadmapNode[];
}
