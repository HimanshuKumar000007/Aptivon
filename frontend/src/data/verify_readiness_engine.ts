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
  calculateReadiness, 
  getReadinessLevel, 
  getExamConfidence, 
  getReadinessBreakdown 
} from "./readinessEngine";

function runTests() {
  console.log("=== STARTING READINESS SCORE ENGINE TESTS ===");

  // Reset storage
  mockLocalStorage.clear();

  // Test 1: Empty state (null overall mastery)
  console.log("\n--- TEST 1: Empty State Check ---");
  const nullReadiness = calculateReadiness(5, 10);
  console.log("Readiness when no quiz data exists (expected null):", nullReadiness);
  if (nullReadiness !== null) {
    throw new Error("TEST 1 FAILED: Expected calculateReadiness to return null when there is no quiz data.");
  }
  console.log("✅ TEST 1 PASSED: Empty state behaves correctly.");

  // Test 2: Level classification rules
  console.log("\n--- TEST 2: Readiness Level Mappings ---");
  if (getReadinessLevel(30) !== "Not Ready") throw new Error("TEST 2 FAILED for score 30");
  if (getReadinessLevel(55) !== "Developing") throw new Error("TEST 2 FAILED for score 55");
  if (getReadinessLevel(75) !== "Almost Ready") throw new Error("TEST 2 FAILED for score 75");
  if (getReadinessLevel(85) !== "Exam Ready") throw new Error("TEST 2 FAILED for score 85");
  console.log("✅ TEST 2 PASSED: Readiness level bounds mapped correctly.");

  // Test 3: Confidence calculation
  console.log("\n--- TEST 3: Confidence Score Calculations ---");
  const conf1 = getExamConfidence(75, 85);
  console.log("Confidence for Readiness 75, Mastery 85 (expected 80):", conf1);
  if (conf1 !== 80) throw new Error("TEST 3 FAILED: Expected confidence 80, got " + conf1);
  console.log("✅ TEST 3 PASSED: Confidence calculated correctly.");

  // Test 4: Breakdown contributions and penalties
  console.log("\n--- TEST 4: Breakdown Contributions & Penalties ---");
  // 0 weak areas (weakAreaScore = 100), 8 completed out of 10 (80%), average mastery 75. 0 critical.
  const breakdown1 = getReadinessBreakdown(75, 0, 8, 10, 0);
  console.log("Breakdown (75, 0, 8/10, 0 crit):", breakdown1);
  if (
    breakdown1.masteryContribution !== 45 || // 75 * 0.6 = 45
    breakdown1.weakAreaContribution !== 20 || // 100 * 0.2 = 20
    breakdown1.completionContribution !== 16 || // 80 * 0.2 = 16
    breakdown1.criticalWeakPenalty !== 0
  ) {
    throw new Error("TEST 4 FAILED: Contributions calculated incorrectly.");
  }

  // 2 weak areas (weakAreaScore = 80), 10 completed out of 10 (100%), average mastery 70. 2 critical.
  const breakdown2 = getReadinessBreakdown(70, 2, 10, 10, 2);
  console.log("Breakdown (70, 2, 10/10, 2 crit):", breakdown2);
  if (
    breakdown2.masteryContribution !== 42 || // 70 * 0.6 = 42
    breakdown2.weakAreaContribution !== 16 || // 80 * 0.2 = 16
    breakdown2.completionContribution !== 20 || // 100 * 0.2 = 20
    breakdown2.criticalWeakPenalty !== -10 // -10 penalty for 2 critical weak areas
  ) {
    throw new Error("TEST 4 FAILED: Contributions with 2 critical weak areas calculated incorrectly.");
  }
  console.log("✅ TEST 4 PASSED: Contributions and penalties computed correctly.");

  // Test 5: calculateReadiness with different critical weak area counts
  console.log("\n--- TEST 5: calculateReadiness Full Integration ---");
  
  // Seed User A: Math = 35% (weak, critical), Reading = 80% (strong), Science = 90% (strong)
  // Overall Mastery = (35 + 80 + 90) / 3 = 68.33 -> 68%
  // Weak area count = 1 (Math), Critical weak count = 1 (Math < 40)
  // Completion = 5 / 10 -> 50%
  // Mastery Contrib = 68 * 0.6 = 40.8 -> 41
  // Weak Contrib = 90 * 0.2 = 18
  // Completion Contrib = 50 * 0.2 = 10
  // Critical Penalty = -5
  // Score = 41 + 18 + 10 - 5 = 64
  mockLocalStorage.clear();
  recordQuizResult("Math Foundations", "Math", 35, 100);
  recordQuizResult("Reading Foundations", "Reading", 80, 100);
  recordQuizResult("Scientific Method", "Science", 90, 100);

  const resA = calculateReadiness(5, 10);
  console.log("User A result:", resA);
  if (!resA || resA.readinessScore !== 64 || resA.level !== "Almost Ready" || resA.criticalWeakAreaCount !== 1) {
    throw new Error("TEST 5 FAILED for User A. Expected score 64, level 'Almost Ready', critical count 1. Got: " + JSON.stringify(resA));
  }

  // Seed User B: Math = 70% (average), Reading = 75% (average), Science = 85% (strong)
  // Overall Mastery = (70 + 75 + 85) / 3 = 76.66 -> 77%
  // Weak area count = 0, Critical weak count = 0
  // Completion = 8 / 10 -> 80%
  // Mastery Contrib = 77 * 0.6 = 46.2 -> 46
  // Weak Contrib = 100 * 0.2 = 20
  // Completion Contrib = 80 * 0.2 = 16
  // Critical Penalty = 0
  // Score = 46 + 20 + 16 = 82
  mockLocalStorage.clear();
  recordQuizResult("Math Foundations", "Math", 70, 100);
  recordQuizResult("Reading Foundations", "Reading", 75, 100);
  recordQuizResult("Scientific Method", "Science", 85, 100);

  const resB = calculateReadiness(8, 10);
  console.log("User B result:", resB);
  if (!resB || resB.readinessScore !== 82 || resB.level !== "Exam Ready" || resB.criticalWeakAreaCount !== 0) {
    throw new Error("TEST 5 FAILED for User B. Expected score 82, level 'Exam Ready', critical count 0. Got: " + JSON.stringify(resB));
  }
  
  console.log("✅ TEST 5 PASSED: Full calculateReadiness calculations verified successfully.");

  console.log("\n🎉 ALL READINESS SCORE ENGINE TESTS PASSED SUCCESSFULLY! 🎉");
}

runTests();
