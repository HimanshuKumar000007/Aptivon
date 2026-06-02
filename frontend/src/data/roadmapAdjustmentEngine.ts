import { loadMasteryRecords } from "./masteryEngine";
import { getRetestHistory } from "./diagnosticRetestEngine";

// Types
export interface RoadmapAdjustment {
  id: string;
  topic: string;
  subject: string;
  reason: string;
  priority: "high" | "medium" | "low";
  action: "insert_recovery" | "increase_revision" | "reduce_revision" | "mark_mastered";
  createdAt: string;
  adjustmentResolved: boolean;
  resolvedAt: string | null;
  impactScore: number;
}

export interface AdjustedMission {
  topic: string;
  subject: string;
  type: "normal" | "recovery";
  priority: "high" | "medium" | "low";
}

export interface VersionedAdjustments {
  version: number;
  adjustments: RoadmapAdjustment[];
}

const STORAGE_KEY = "aptivon_roadmap_adjustments";

// Load adjustments from localStorage with versioned fallback
function loadAdjustmentsData(): VersionedAdjustments {
  if (typeof window === "undefined" || !window.localStorage) {
    return { version: 1, adjustments: [] };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { version: 1, adjustments: [] };
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.adjustments)) {
      return parsed;
    }
    // Migration if the legacy structure was just an array
    if (Array.isArray(parsed)) {
      return { version: 1, adjustments: parsed };
    }
    return { version: 1, adjustments: [] };
  } catch (e) {
    console.error("Failed to parse roadmap adjustments:", e);
    return { version: 1, adjustments: [] };
  }
}

// Save adjustments back to localStorage
function saveAdjustmentsData(data: VersionedAdjustments): void {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error("Failed to save roadmap adjustments:", e);
  }
}

// Save a single adjustment
export function saveAdjustment(adjustment: RoadmapAdjustment): void {
  const data = loadAdjustmentsData();
  const existingIdx = data.adjustments.findIndex(a => a.id === adjustment.id);
  if (existingIdx !== -1) {
    data.adjustments[existingIdx] = adjustment;
  } else {
    data.adjustments.push(adjustment);
  }
  saveAdjustmentsData(data);
}

// Get stored adjustments history
export function getAdjustmentHistory(): RoadmapAdjustment[] {
  return loadAdjustmentsData().adjustments;
}

// Generate roadmap adjustments dynamically based on mastery records & retests
export function generateRoadmapAdjustments(): RoadmapAdjustment[] {
  const masteryRecords = loadMasteryRecords();
  const retestHistory = getRetestHistory();
  const data = loadAdjustmentsData();
  const today = new Date().toISOString();

  // Keep track of active adjustments we want to apply/update
  const activeAdjsThisRun: { topic: string; subject: string; action: string; priority: "high" | "medium" | "low"; reason: string; impactScore: number }[] = [];

  for (const [key, record] of Object.entries(masteryRecords)) {
    const topic = record.topic;
    const subject = record.subject;
    const mastery = record.masteryScore;

    // Calculate impact score: (100 - mastery) + riskBonus + retestFailureBonus
    let riskBonus = 0;
    if (mastery < 40) {
      riskBonus = 20;
    } else if (mastery <= 59) {
      riskBonus = 10;
    }

    let retestFailureBonus = 0;
    const latestRetest = [...retestHistory]
      .reverse()
      .find(entry => entry.topics.includes(topic));
    
    if (latestRetest && latestRetest.score < 70) {
      retestFailureBonus = 15;
    }

    const impactScore = (100 - mastery) + riskBonus + retestFailureBonus;

    // Apply rules
    // Rule 1: Mastery < 40 -> insert_recovery
    if (mastery < 40) {
      activeAdjsThisRun.push({
        topic,
        subject,
        action: "insert_recovery",
        priority: "high",
        reason: "Topic remains critically weak after assessment.",
        impactScore
      });
    }

    // Rule 2: Mastery 40-59 -> increase_revision
    if (mastery >= 40 && mastery <= 59) {
      activeAdjsThisRun.push({
        topic,
        subject,
        action: "increase_revision",
        priority: "medium",
        reason: "Additional revision recommended.",
        impactScore
      });
    }

    // Rule 4: Mastery >= 80 -> mark_mastered
    if (mastery >= 80) {
      activeAdjsThisRun.push({
        topic,
        subject,
        action: "mark_mastered",
        priority: "low",
        reason: "Topic consistently demonstrates strong performance.",
        impactScore
      });
    }

    // Rule 5: Retest improvement >= 15% -> reduce_revision
    const hasBigRetestImprovement = retestHistory.some(
      entry => entry.topics.includes(topic) && (entry.score - entry.beforeMastery >= 15)
    );
    if (hasBigRetestImprovement) {
      activeAdjsThisRun.push({
        topic,
        subject,
        action: "reduce_revision",
        priority: "low",
        reason: "Improvement trend detected.",
        impactScore
      });
    }
  }

  // Update existing adjustments in persistent store or create new ones
  const updatedAdjustments = [...data.adjustments];

  // 1. Process active adjustments this run
  for (const active of activeAdjsThisRun) {
    const existingIndex = updatedAdjustments.findIndex(
      a => a.topic.trim().toLowerCase() === active.topic.trim().toLowerCase() && 
           a.action === active.action && 
           !a.adjustmentResolved
    );

    if (existingIndex !== -1) {
      // Update impact score of existing active adjustment to keep it fresh
      updatedAdjustments[existingIndex].impactScore = active.impactScore;
    } else {
      // Create new adjustment
      const newAdj: RoadmapAdjustment = {
        id: `adj_${active.topic.replace(/\s+/g, '_').toLowerCase()}_${active.action}_${Date.now()}`,
        topic: active.topic,
        subject: active.subject,
        reason: active.reason,
        priority: active.priority,
        action: active.action as any,
        createdAt: today,
        adjustmentResolved: false,
        resolvedAt: null,
        impactScore: active.impactScore
      };
      updatedAdjustments.push(newAdj);
    }
  }

  // 2. Resolve adjustments that are no longer active
  for (let i = 0; i < updatedAdjustments.length; i++) {
    const adj = updatedAdjustments[i];
    if (adj.adjustmentResolved) continue;

    // Find if this adjustment type is still recommended for this topic
    const isStillRecommended = activeAdjsThisRun.some(
      active => active.topic.trim().toLowerCase() === adj.topic.trim().toLowerCase() && 
                active.action === adj.action
    );

    if (!isStillRecommended) {
      // Transition criteria to mark resolved
      const record = masteryRecords[adj.topic.trim().toLowerCase()];
      const currentMastery = record ? record.masteryScore : 0;

      // Determine resolution conditions:
      // - insert_recovery resolves if current mastery is >= 40
      // - increase_revision resolves if current mastery is >= 60 (or falls to <40 and gets superseded by recovery)
      // - mark_mastered resolves if mastery drops below 80
      // - reduce_revision resolves if mastery drops below 40
      let shouldResolve = false;
      if (adj.action === "insert_recovery" && currentMastery >= 40) {
        shouldResolve = true;
      } else if (adj.action === "increase_revision" && (currentMastery >= 60 || currentMastery < 40)) {
        shouldResolve = true;
      } else if (adj.action === "mark_mastered" && currentMastery < 80) {
        shouldResolve = true;
      } else if (adj.action === "reduce_revision" && currentMastery < 40) {
        shouldResolve = true;
      } else if (!record) {
        // Resolve if mastery record deleted
        shouldResolve = true;
      }

      if (shouldResolve) {
        updatedAdjustments[i] = {
          ...adj,
          adjustmentResolved: true,
          resolvedAt: today
        };
      }
    }
  }

  data.adjustments = updatedAdjustments;
  saveAdjustmentsData(data);

  // Return only active (unresolved) adjustments
  return updatedAdjustments.filter(a => !a.adjustmentResolved);
}

// Get recovery topics (sorted by impactScore DESC)
export function getRecoveryTopics(): string[] {
  const activeAdjs = generateRoadmapAdjustments();
  return activeAdjs
    .filter(a => a.action === "insert_recovery")
    .sort((a, b) => b.impactScore - a.impactScore)
    .map(a => a.topic);
}

// Create Adjusted Recovery Mission
export function createRecoveryMission(topic: string, subject: string): AdjustedMission {
  return {
    topic,
    subject,
    type: "recovery",
    priority: "high"
  };
}

// Retrieve stats overview
export function getAdjustmentStats() {
  const data = loadAdjustmentsData();
  const active = data.adjustments.filter(a => !a.adjustmentResolved);
  const resolved = data.adjustments.filter(a => a.adjustmentResolved);

  return {
    activeAdjustments: active.length,
    recoveryMissions: active.filter(a => a.action === "insert_recovery").length,
    masteredTopics: active.filter(a => a.action === "mark_mastered").length,
    resolvedAdjustments: resolved.length
  };
}

// Combine original roadmap + recovery missions, returning adjusted view
export function getAdjustedRoadmap(originalRoadmap: any[]): any[] {
  const recoveryTopics = getRecoveryTopics();
  if (recoveryTopics.length === 0 || originalRoadmap.length === 0) {
    return originalRoadmap;
  }

  // Find active node index in originalRoadmap
  let activeIdx = originalRoadmap.findIndex(node => node.status === 'current');
  if (activeIdx === -1) {
    activeIdx = originalRoadmap.findIndex(node => node.status === 'locked');
  }
  if (activeIdx === -1) {
    activeIdx = 0;
  }

  // Create recovery nodes for weak topics
  const recoveryNodes = recoveryTopics.map(topic => {
    // Find subject from originalNodes or default
    const originalNode = originalRoadmap.find(
      node => node.topic.trim().toLowerCase() === topic.trim().toLowerCase()
    );
    const subject = originalNode ? originalNode.subject : "Math";
    
    return {
      id: `recovery_${topic.replace(/\s+/g, '_').toLowerCase()}`,
      topic,
      subject,
      session_type: "review",
      status: "locked",
      estimated_minutes: 15,
      xp_reward: 25,
      reason: "Topic remains critically weak after assessment.",
      isRecovery: true
    };
  });

  const combined: any[] = [];

  // 1. Add completed original nodes (all nodes before activeIdx)
  for (let i = 0; i < activeIdx; i++) {
    combined.push({
      ...originalRoadmap[i],
      status: originalRoadmap[i].status
    });
  }

  // 2. Add recovery nodes
  for (let i = 0; i < recoveryNodes.length; i++) {
    combined.push(recoveryNodes[i]);
  }

  // 3. Add remaining original nodes
  for (let i = activeIdx; i < originalRoadmap.length; i++) {
    combined.push({
      ...originalRoadmap[i],
      status: "locked" // locked until recovery nodes are complete
    });
  }

  // Determine current active node (first incomplete node in the combined list)
  let firstIncompleteFound = false;
  for (let i = 0; i < combined.length; i++) {
    const node = combined[i];
    if (node.status === "completed") {
      continue;
    }
    if (!firstIncompleteFound) {
      node.status = "current";
      firstIncompleteFound = true;
    } else {
      node.status = "locked";
    }
  }

  // Re-assign positions sequentially
  return combined.map((node, index) => ({
    ...node,
    position: index + 1
  }));
}

// Reset adjustments state (for testing)
export function resetAdjustmentsState(): void {
  if (typeof window === "undefined" || !window.localStorage) return;
  window.localStorage.removeItem(STORAGE_KEY);
}
