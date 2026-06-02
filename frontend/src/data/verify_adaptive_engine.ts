// Mock localStorage globally for Node.js execution environment
const store: Record<string, string> = {};
const mockLocalStorage = {
  getItem: (key: string) => store[key] || null,
  setItem: (key: string, value: string) => { store[key] = value; },
  removeItem: (key: string) => { delete store[key]; },
  clear: () => { for (const k in store) delete store[k]; }
};

if (typeof global !== "undefined") {
  (global as any).window = { localStorage: mockLocalStorage };
}

import { recordQuizResult } from "./masteryEngine";
import { 
  generateRecommendation, 
  generateRecommendations, 
  getRecommendedTopic, 
  getStudyPriority, 
  getRecoveryPlan 
} from "./adaptiveEngine";

function runTests() {
  console.log("=== STARTING ADAPTIVE RECOMMENDATION ENGINE TESTS ===");

  // Reset storage mock
  mockLocalStorage.clear();

  // Test 1: Single topic recommendation rules & fields
  console.log("\n--- TEST 1: Single Recommendation Mapping ---");
  const highRec = generateRecommendation("Percentages", 30);
  const medRec = generateRecommendation("Fractions Basics", 55);
  const lowRec = generateRecommendation("Linear Equations", 75);
  const noneRec = generateRecommendation("Math Foundations", 90);

  console.log("High Rec (30%):", highRec);
  console.log("Med Rec (55%):", medRec);
  console.log("Low Rec (75%):", lowRec);
  console.log("None Rec (90%):", noneRec);

  if (highRec.priority !== "high" || highRec.estimatedRecoverySessions !== 3 || highRec.confidence !== 70) {
    throw new Error("TEST 1 FAILED: Expected priority 'high', sessions 3, confidence 70 for score 30.");
  }
  if (!highRec.lastRecommendedAt || typeof highRec.lastRecommendedAt !== "string") {
    throw new Error("TEST 1 FAILED: Expected lastRecommendedAt string to be present.");
  }

  if (medRec.priority !== "medium" || medRec.estimatedRecoverySessions !== 2 || medRec.confidence !== 45) {
    throw new Error("TEST 1 FAILED: Expected priority 'medium', sessions 2, confidence 45 for score 55.");
  }

  if (lowRec.priority !== "low" || lowRec.estimatedRecoverySessions !== 1 || lowRec.confidence !== 25) {
    throw new Error("TEST 1 FAILED: Expected priority 'low', sessions 1, confidence 25 for score 75.");
  }

  if (noneRec.priority !== "none" || noneRec.estimatedRecoverySessions !== 0 || noneRec.confidence !== 10) {
    throw new Error("TEST 1 FAILED: Expected priority 'none', sessions 0, confidence 10 for score 90.");
  }
  console.log("✅ TEST 1 PASSED: Single recommendation fields mapped correctly.");

  // Test 2: List recommendations filtering & sorting
  console.log("\n--- TEST 2: Filtering & Sorting Recommendations ---");
  // Seed quiz results
  recordQuizResult("Percentages", "Math", 3, 10);    // 30% -> High priority, confidence 70
  recordQuizResult("Fractions", "Math", 5, 10);      // 50% -> Medium priority, confidence 50
  recordQuizResult("Decimals", "Math", 2, 10);       // 20% -> High priority, confidence 80 (should be weakest overall)
  recordQuizResult("Geometry", "Math", 7, 10);       // 70% -> Low priority, confidence 30
  recordQuizResult("Passed Topic", "Math", 9, 10);   // 90% -> None priority (should be filtered out)

  const recs = generateRecommendations();
  console.log("Generated Recommendations:", recs);

  if (recs.length !== 4) {
    throw new Error(`TEST 2 FAILED: Expected 4 recommendations (excluding None priority), got ${recs.length}`);
  }

  // Sorting order check: High (20%) -> High (30%) -> Medium (50%) -> Low (70%)
  if (recs[0].topic !== "Decimals" || recs[0].mastery !== 20) {
    throw new Error("TEST 2 FAILED: Sorted recommendations should place Decimals (20%, High) first.");
  }
  if (recs[1].topic !== "Percentages" || recs[1].mastery !== 30) {
    throw new Error("TEST 2 FAILED: Sorted recommendations should place Percentages (30%, High) second.");
  }
  if (recs[2].topic !== "Fractions" || recs[2].mastery !== 50) {
    throw new Error("TEST 2 FAILED: Sorted recommendations should place Fractions (50%, Medium) third.");
  }
  if (recs[3].topic !== "Geometry" || recs[3].mastery !== 70) {
    throw new Error("TEST 2 FAILED: Sorted recommendations should place Geometry (70%, Low) fourth.");
  }
  console.log("✅ TEST 2 PASSED: Filtering and sorting priorities match rules.");

  // Test 3: getRecommendedTopic
  console.log("\n--- TEST 3: Recommended Topic ---");
  const recommended = getRecommendedTopic();
  console.log("Recommended Topic:", recommended);
  if (!recommended || recommended.topic !== "Decimals" || recommended.mastery !== 20) {
    throw new Error("TEST 3 FAILED: Expected Decimals (20%) as the recommended topic.");
  }
  console.log("✅ TEST 3 PASSED: getRecommendedTopic returned weakest topic.");

  // Test 4: getStudyPriority
  console.log("\n--- TEST 4: Study Priority ---");
  if (getStudyPriority(null) !== "LOW") throw new Error("TEST 4 FAILED: Expected LOW for null mastery.");
  if (getStudyPriority(50) !== "HIGH") throw new Error("TEST 4 FAILED: Expected HIGH for 50% average mastery.");
  if (getStudyPriority(75) !== "MEDIUM") throw new Error("TEST 4 FAILED: Expected MEDIUM for 75% average mastery.");
  if (getStudyPriority(85) !== "LOW") throw new Error("TEST 4 FAILED: Expected LOW for 85% average mastery.");
  console.log("✅ TEST 4 PASSED: getStudyPriority correctly calculated.");

  // Test 5: getRecoveryPlan
  console.log("\n--- TEST 5: Recovery Plan ---");
  const plan = getRecoveryPlan();
  console.log("Recovery Plan:", plan);
  if (!plan || plan.focusTopic !== "Decimals" || plan.sessions !== 3) {
    throw new Error("TEST 5 FAILED: Expected recovery plan for Decimals with 3 sessions.");
  }
  console.log("✅ TEST 5 PASSED: Recovery plan generated correctly.");

  console.log("\n🎉 ALL ADAPTIVE ENGINE TESTS PASSED SUCCESSFULLY! 🎉");
}

runTests();
