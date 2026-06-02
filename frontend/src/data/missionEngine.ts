import { supabase } from "../lib/supabase";

/**
 * Marks a specific roadmap node as completed in the database.
 */
export async function completeMission(nodeId: string): Promise<void> {
  if (!nodeId || !nodeId.trim()) {
    throw new Error("Validation Error: nodeId is required.");
  }

  const { error } = await supabase
    .from("roadmap_nodes")
    .update({
      status: "completed",
      completed_at: new Date().toISOString()
    })
    .eq("id", nodeId);

  if (error) {
    throw new Error(`Failed to complete mission: ${error.message}`);
  }
}

/**
 * Finds the next locked roadmap node in sequence and activates it.
 */
export async function unlockNextMission(userId: string): Promise<void> {
  if (!userId || !userId.trim()) {
    throw new Error("Validation Error: userId is required.");
  }

  // Find the locked node with the lowest position
  const { data, error } = await supabase
    .from("roadmap_nodes")
    .select("id, position")
    .eq("user_id", userId)
    .eq("status", "locked")
    .order("position", { ascending: true })
    .limit(1);

  if (error) {
    throw new Error(`Failed to find next locked mission: ${error.message}`);
  }

  // If a next locked node is found, unlock/activate it
  if (data && data.length > 0) {
    const nextNode = data[0];
    const { error: updateError } = await supabase
      .from("roadmap_nodes")
      .update({
        status: "current",
        unlocked_at: new Date().toISOString()
      })
      .eq("id", nextNode.id);

    if (updateError) {
      throw new Error(`Failed to unlock next mission: ${updateError.message}`);
    }
  }
}

/**
 * Completes the active mission for the user (or a specific nodeId) and unlocks the next one in sequence.
 */
export async function completeAndAdvanceMission(userId: string, nodeId?: string): Promise<void> {
  if (!userId || !userId.trim()) {
    throw new Error("Validation Error: userId is required.");
  }

  let targetNodeId = nodeId;

  if (!targetNodeId) {
    // Find the currently active node
    const { data, error } = await supabase
      .from("roadmap_nodes")
      .select("id")
      .eq("user_id", userId)
      .eq("status", "current")
      .order("position", { ascending: true })
      .limit(1);

    if (error) {
      throw new Error(`Failed to check active mission: ${error.message}`);
    }

    if (!data || data.length === 0) {
      // If there's no active mission, we just unlock the next mission sequence to heal any corrupted state
      await unlockNextMission(userId);
      return;
    }

    targetNodeId = data[0].id;
  }

  if (targetNodeId) {
    await completeMission(targetNodeId);
  }
  await unlockNextMission(userId);
}
