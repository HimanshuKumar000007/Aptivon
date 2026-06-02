import {
  generateRoadmapAdjustments,
  getRecoveryTopics,
  createRecoveryMission,
  getAdjustmentStats,
  getAdjustedRoadmap,
  resetAdjustmentsState,
  getAdjustmentHistory
} from "./roadmapAdjustmentEngine";
import { saveMasteryRecords } from "./masteryEngine";
import { resetRetestState, recordRetestResult } from "./diagnosticRetestEngine";

// Mock localStorage if in Node environment
if (typeof window === "undefined") {
  const store: Record<string, string> = {};
  (global as any).window = {
    localStorage: {
      getItem: (key: string) => store[key] || null,
      setItem: (key: string, value: string) => { store[key] = String(value); },
      removeItem: (key: string) => { delete store[key]; },
      clear: () => { Object.keys(store).forEach(k => delete store[k]); }
    }
  };
}

console.log("=== STARTING ROADMAP ADJUSTMENT ENGINE TESTS ===");

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

// Seed mastery records
function seedMastery(topic: string, subject: string, masteryScore: number) {
  const records = {
    [topic.trim().toLowerCase()]: {
      topic,
      subject,
      attempts: 1,
      correctAnswers: Math.round(masteryScore / 10),
      totalQuestions: 10,
      accuracy: masteryScore,
      masteryScore
    }
  };
  saveMasteryRecords(records);
}

try {
  // Clear states
  resetAdjustmentsState();
  resetRetestState();
  saveMasteryRecords({});

  console.log("\n--- TEST 1: Default State (No Adjustments) ---");
  let adjs = generateRoadmapAdjustments();
  let stats = getAdjustmentStats();
  console.log("Active adjustments (expected 0):", adjs.length);
  console.log("Stats active (expected 0):", stats.activeAdjustments);
  assert(adjs.length === 0, "No adjustments should exist initially");
  assert(stats.activeAdjustments === 0, "Active adjustments should be 0");
  console.log("✅ TEST 1 PASSED");

  console.log("\n--- TEST 2: Rule 1 & Rule 2 & Rule 4 Triggers ---");
  // Seed topics to meet different rules
  const records = {
    "fractions basics": { topic: "Fractions Basics", subject: "Math", attempts: 1, correctAnswers: 3, totalQuestions: 10, accuracy: 30, masteryScore: 30 }, // insert_recovery
    "civics foundations": { topic: "Civics Foundations", subject: "Social", attempts: 1, correctAnswers: 5, totalQuestions: 10, accuracy: 50, masteryScore: 50 }, // increase_revision
    "scientific method": { topic: "Scientific Method", subject: "Science", attempts: 1, correctAnswers: 8, totalQuestions: 10, accuracy: 80, masteryScore: 80 }, // mark_mastered
    "reading foundations": { topic: "Reading Foundations", subject: "Reading", attempts: 1, correctAnswers: 7, totalQuestions: 10, accuracy: 70, masteryScore: 70 } // No adjustment (60-79)
  };
  saveMasteryRecords(records);

  adjs = generateRoadmapAdjustments();
  console.log("Generated active adjustments count (expected 3):", adjs.length);
  assert(adjs.length === 3, "Should have 3 adjustments for weak, average, and strong topics");

  const recoveryAdj = adjs.find(a => a.topic === "Fractions Basics");
  const revisionAdj = adjs.find(a => a.topic === "Civics Foundations");
  const masteredAdj = adjs.find(a => a.topic === "Scientific Method");
  const normalAdj = adjs.find(a => a.topic === "Reading Foundations");

  assert(recoveryAdj !== undefined && recoveryAdj.action === "insert_recovery" && recoveryAdj.priority === "high", "Fractions Basics should insert recovery");
  assert(revisionAdj !== undefined && revisionAdj.action === "increase_revision" && revisionAdj.priority === "medium", "Civics Foundations should increase revision");
  assert(masteredAdj !== undefined && masteredAdj.action === "mark_mastered" && masteredAdj.priority === "low", "Scientific Method should mark mastered");
  assert(normalAdj === undefined, "Reading Foundations (70% mastery) should have no adjustment");
  
  // Verify impact score calculation:
  // Fractions Basics: mastery=30. impactScore = (100 - 30) + 20 (riskBonus) + 0 (retestFailureBonus) = 90
  console.log("Fractions Basics impactScore (expected 90):", recoveryAdj?.impactScore);
  assert(recoveryAdj?.impactScore === 90, "Fractions Basics impactScore should be 90");
  
  console.log("✅ TEST 2 PASSED");

  console.log("\n--- TEST 3: Rule 5 Trigger (Retest Improvement >= 15%) ---");
  // Simulate a retest improvement:
  // "Reading Foundations" goes from 70% before to 85% after (+15% gain)
  const retestAnswers = [
    { topic: "Reading Foundations", isCorrect: true },
    { topic: "Reading Foundations", isCorrect: true }
  ];
  // Seed Reading Foundations at 70 first, then record retest results
  seedMastery("Reading Foundations", "Reading", 70);
  recordRetestResult(retestAnswers); // will write to retest history with gain >= 15

  adjs = generateRoadmapAdjustments();
  const reduceRevisionAdj = adjs.find(a => a.topic === "Reading Foundations" && a.action === "reduce_revision");
  console.log("Found reduce_revision adjustment:", reduceRevisionAdj !== undefined);
  assert(reduceRevisionAdj !== undefined, "Reading Foundations should trigger reduce_revision");
  assert(reduceRevisionAdj?.priority === "low", "Reduce revision should have low priority");
  console.log("✅ TEST 3 PASSED");

  console.log("\n--- TEST 4: Recovery Topics Priority Sorting (DESC impactScore) ---");
  // Seed two topics in recovery:
  // Fractions Basics: mastery 20. impactScore = (100 - 20) + 20 = 100
  // Decimals Basics: mastery 35. impactScore = (100 - 35) + 20 = 85
  const newRecords = {
    "fractions basics": { topic: "Fractions Basics", subject: "Math", attempts: 1, correctAnswers: 2, totalQuestions: 10, accuracy: 20, masteryScore: 20 },
    "decimals basics": { topic: "Decimals Basics", subject: "Math", attempts: 1, correctAnswers: 3, totalQuestions: 10, accuracy: 35, masteryScore: 35 }
  };
  saveMasteryRecords(newRecords);

  const recoveryTopics = getRecoveryTopics();
  console.log("Recovery topics sorted (expected Fractions, Decimals):", recoveryTopics);
  assert(recoveryTopics[0] === "Fractions Basics", "Fractions Basics (impactScore 100) should be first");
  assert(recoveryTopics[1] === "Decimals Basics", "Decimals Basics (impactScore 85) should be second");
  console.log("✅ TEST 4 PASSED");

  console.log("\n--- TEST 5: Adjusted Roadmap View (Splicing & Immutability) ---");
  const originalRoadmap = [
    { position: 1, topic: "Math Foundations", subject: "Math", status: "completed" },
    { position: 2, topic: "Decimals Basics", subject: "Math", status: "current" },
    { position: 3, topic: "Percentages", subject: "Math", status: "locked" }
  ];

  const adjusted = getAdjustedRoadmap(originalRoadmap);
  console.log("Original roadmap length (expected 3):", originalRoadmap.length);
  console.log("Adjusted roadmap length (expected 5):", adjusted.length);
  assert(originalRoadmap.length === 3, "Original roadmap must remain immutable");
  assert(adjusted.length === 5, "Adjusted roadmap should contain original nodes + 2 recovery nodes");

  // Check positions and statuses
  console.log("Adjusted roadmap positions:", adjusted.map(n => n.position));
  console.log("Adjusted roadmap topics:", adjusted.map(n => n.topic));
  console.log("Adjusted roadmap statuses:", adjusted.map(n => n.status));
  
  assert(adjusted[0].topic === "Math Foundations" && adjusted[0].status === "completed", "Node 1 should be completed");
  assert(adjusted[1].isRecovery && adjusted[1].topic === "Fractions Basics" && adjusted[1].status === "current", "Fractions Basics (weakest recovery) should be spliced first and be current");
  assert(adjusted[2].isRecovery && adjusted[2].topic === "Decimals Basics" && adjusted[2].status === "locked", "Decimals Basics (recovery) should be spliced second and be locked");
  assert(adjusted[3].topic === "Decimals Basics" && adjusted[3].status === "locked", "Original current node should be pushed and locked");
  
  // Re-indexing position test
  assert(adjusted.every((node, i) => node.position === i + 1), "Positions must be sequentially re-indexed 1-5");
  console.log("✅ TEST 5 PASSED");

  console.log("\n--- TEST 6: Adjustment Dynamic Resolution ---");
  // Simulate improvement of Fractions Basics from 20 to 50
  // Topic is no longer in recovery (>= 40), so insert_recovery adjustment should resolve
  const updatedRecords = {
    "fractions basics": { topic: "Fractions Basics", subject: "Math", attempts: 2, correctAnswers: 5, totalQuestions: 10, accuracy: 50, masteryScore: 50 },
    "decimals basics": { topic: "Decimals Basics", subject: "Math", attempts: 1, correctAnswers: 3, totalQuestions: 10, accuracy: 35, masteryScore: 35 }
  };
  saveMasteryRecords(updatedRecords);

  adjs = generateRoadmapAdjustments();
  stats = getAdjustmentStats();
  console.log("Active adjustments (expected 2 - Decimals recovery & Fractions revision):", adjs.length);
  console.log("Resolved adjustments (expected 1 - Fractions recovery):", stats.resolvedAdjustments);
  
  assert(stats.resolvedAdjustments >= 1, "Fractions recovery adjustment should be resolved");
  
  const history = getAdjustmentHistory();
  const fractionsRecoveryHistory = history.find(a => a.topic === "Fractions Basics" && a.action === "insert_recovery");
  assert(fractionsRecoveryHistory?.adjustmentResolved === true, "History item must be marked resolved");
  assert(fractionsRecoveryHistory?.resolvedAt !== null, "Resolved timestamp should be logged");
  console.log("✅ TEST 6 PASSED");

  console.log("\n🎉 ALL ROADMAP ADJUSTMENT ENGINE TESTS PASSED SUCCESSFULLY! 🎉");

} catch (e: any) {
  console.error("\n❌ A TEST FAILING ENCOUNTERED:");
  console.error(e.message);
  process.exit(1);
}
