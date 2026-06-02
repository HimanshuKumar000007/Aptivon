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
  (global as any).localStorage = mockLocalStorage;
}

import {
  generatePassPrediction,
  getPassProbability,
  getExamRiskLevel,
  getEstimatedWeeksToReady,
  getPredictionConfidence,
  getBiggestRiskFactor,
  getPredictionTrend,
  getPredictionBreakdown,
  updatePredictionHistory
} from "./passPredictionEngine";

function runTests() {
  console.log("=== STARTING PASS PREDICTION ENGINE TESTS ===");

  // Reset storage
  mockLocalStorage.clear();

  // Test 1: Empty-state handling
  console.log("\n--- TEST 1: Empty-State Behavior ---");
  const predictionEmpty = generatePassPrediction(0, 0);
  console.log("Prediction on empty state (expected null):", predictionEmpty);
  if (predictionEmpty !== null) {
    throw new Error("TEST 1 FAILED: Prediction should be null when no mastery records exist.");
  }
  
  const probEmpty = getPassProbability(0, 0);
  console.log("Probability on empty state (expected 0):", probEmpty);
  if (probEmpty !== 0) {
    throw new Error("TEST 1 FAILED: Probability should be 0 when empty.");
  }

  const riskEmpty = getExamRiskLevel(0, 0);
  console.log("Risk level on empty state (expected High Risk):", riskEmpty);
  if (riskEmpty !== "High Risk") {
    throw new Error("TEST 1 FAILED: Risk should be High Risk when empty.");
  }

  const weeksEmpty = getEstimatedWeeksToReady(0, 0);
  console.log("Weeks to ready on empty state (expected 12):", weeksEmpty);
  if (weeksEmpty !== 12) {
    throw new Error("TEST 1 FAILED: Weeks to ready should be 12 when empty.");
  }

  console.log("✅ TEST 1 PASSED: Empty state fallbacks verified.");

  // Seed data for calculation tests
  console.log("\n--- Seed Study Data ---");
  
  // Seed mastery records: Math Foundations (80% score, 5 attempts) and Fractions Basics (60% score, 3 attempts)
  // Overall mastery = (80 + 60) / 2 = 70%
  // Total attempts = 5 + 3 = 8 attempts
  const mockMastery = {
    "math foundations": { topic: "Math Foundations", subject: "Math", attempts: 5, masteryScore: 80 },
    "fractions basics": { topic: "Fractions Basics", subject: "Math", attempts: 3, masteryScore: 60 }
  };
  mockLocalStorage.setItem("aptivon_mastery_records", JSON.stringify(mockMastery));

  // Seed streak consistency sessions: 5 study sessions over the last 7 days -> 5/7 = 71% consistency
  const todayDate = new Date();
  const sessions = [];
  for (let i = 0; i < 5; i++) {
    const d = new Date(todayDate);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    sessions.push({ date: dateStr, type: "mission" as const });
  }
  mockLocalStorage.setItem("aptivon_study_sessions", JSON.stringify(sessions));

  // Seed streak data fallback
  const mockStreak = {
    currentStreak: 4,
    longestStreak: 5,
    totalStudyDays: 6,
    lastStudyDate: "2026-06-01",
    weeklyConsistency: 71,
    studyDaysThisMonth: 6
  };
  mockLocalStorage.setItem("aptivon_streak_data", JSON.stringify(mockStreak));

  // Seed revision stats: dueToday = 3. revisionScore = 100 - (3 * 10) = 70%
  const mockRevisions = [
    { topic: "Math Foundations", subject: "Math", reviewDate: "2026-06-01" }, // due
    { topic: "Fractions Basics", subject: "Math", reviewDate: "2026-06-02" }, // due
    { topic: "Reading Foundations", subject: "Reading", reviewDate: "2026-06-01" } // due
  ];
  mockLocalStorage.setItem("aptivon_revision_queue", JSON.stringify(mockRevisions));

  // Seed gamification XP level progress: level 3, progressPercent = 50%
  const mockXP = { totalXP: 350, currentLevel: 3 }; // level 3 starts at 250, next is 450. range = 200. progress = (350 - 250) / 200 = 50%.
  mockLocalStorage.setItem("aptivon_xp_data", JSON.stringify(mockXP));

  // Test 2: Breakdown calculations
  console.log("\n--- TEST 2: Prediction Breakdown Calculations ---");
  // Readiness inputs: completion = 8/10 completed (80% completion = 16 contribution).
  // Weak areas count: 0 (since both mockMastery scores are >= 60). weakArea contribution = Math.round(100 * 0.2) = 20 contribution.
  // Mastery contribution = Math.round(70 * 0.6) = 42.
  // ReadinessScore = 42 + 20 + 16 = 78%.
  const breakdown = getPredictionBreakdown(8, 10);
  console.log("Calculated breakdown:", breakdown);
  if (
    breakdown.mastery !== 70 ||
    breakdown.readiness !== 78 ||
    breakdown.consistency !== 71 ||
    breakdown.revision !== 70 ||
    breakdown.xp !== 50
  ) {
    throw new Error("TEST 2 FAILED: Prediction breakdown components computed incorrectly.");
  }
  console.log("✅ TEST 2 PASSED: Breakdown components correctly extracted.");

  // Test 3: Pass Probability formula weighting
  console.log("\n--- TEST 3: Pass Probability Weighting ---");
  // Weighted:
  // Mastery: 70 * 0.40 = 28.0
  // Readiness: 78 * 0.30 = 23.4
  // Consistency: 71 * 0.15 = 10.65
  // Revision: 70 * 0.10 = 7.0
  // XP: 50 * 0.05 = 2.5
  // Sum = 28.0 + 23.4 + 10.65 + 7.0 + 2.5 = 71.55 -> Round to 72%
  const prob = getPassProbability(8, 10);
  console.log("Pass probability computed (expected 72):", prob);
  if (prob !== 72) {
    throw new Error(`TEST 3 FAILED: Expected pass probability 72%, got ${prob}%`);
  }
  console.log("✅ TEST 3 PASSED: Weighted probability formula behaves correctly.");

  // Test 4: Score Range, Risk Level, and Weeks to Ready
  console.log("\n--- TEST 4: GED Score Ranges, Risks, and Ready Weeks ---");
  // Probability = 72%
  // Ranges: 70-79 -> 145-165
  // Risk: 60-79 -> Moderate Risk
  // Weeks: 70-84 -> 2 weeks
  const prediction = generatePassPrediction(8, 10)!;
  console.log("Full prediction result:", prediction);

  if (
    prediction.expectedScoreRange.min !== 145 ||
    prediction.expectedScoreRange.max !== 165 ||
    prediction.riskLevel !== "Moderate Risk" ||
    prediction.estimatedWeeksToReady !== 2 ||
    prediction.readinessStatus !== "Almost Ready"
  ) {
    throw new Error("TEST 4 FAILED: GED Score range, risk label, or ready weeks mapping incorrect.");
  }
  console.log("✅ TEST 4 PASSED: Expected scores, risk, and ready week intervals successfully verified.");

  // Test 5: Prediction Confidence Level based on Quiz Attempts Count
  console.log("\n--- TEST 5: Prediction Confidence Level ---");
  // We have 8 total attempts in mockMastery. Attempts range: 4-10 quizzes = 70%
  const conf = getPredictionConfidence();
  console.log("Prediction confidence (expected 70):", conf);
  if (conf !== 70) {
    throw new Error(`TEST 5 FAILED: Expected confidence 70%, got ${conf}%`);
  }

  // Update mastery to 11 attempts
  mockMastery["math foundations"].attempts = 8;
  mockLocalStorage.setItem("aptivon_mastery_records", JSON.stringify(mockMastery));
  const confHigh = getPredictionConfidence();
  console.log("Prediction confidence for 11 attempts (expected 90):", confHigh);
  if (confHigh !== 90) {
    throw new Error(`TEST 5 FAILED: Expected confidence 90%, got ${confHigh}%`);
  }
  console.log("✅ TEST 5 PASSED: Prediction confidence levels resolve correctly.");

  // Test 6: Biggest Risk Factor resolution
  console.log("\n--- TEST 6: Biggest Risk Factor Resolution ---");
  // Breakdown scores: consistency: 80, revision: 70, mastery: 70, readiness: 78
  // Lowest scores: revision (70) and mastery (70). The algorithm sorts them.
  // Let's verify what the biggest risk factor resolves to:
  const risk = getBiggestRiskFactor(8, 10);
  console.log("Biggest Risk Factor resolved (expected 'Poor revision compliance' or 'Low mastery'):", risk);
  if (risk !== "Poor revision compliance" && risk !== "Low mastery") {
    throw new Error(`TEST 6 FAILED: Expected 'Poor revision compliance' or 'Low mastery', got '${risk}'`);
  }

  // Seed 3 weak areas (Mastery < 60) -> Triggers "Too many weak areas"
  const mockMasteryManyWeak = {
    "topic a": { topic: "Topic A", subject: "Math", attempts: 1, masteryScore: 35 },
    "topic b": { topic: "Topic B", subject: "Math", attempts: 1, masteryScore: 40 },
    "topic c": { topic: "Topic C", subject: "Math", attempts: 1, masteryScore: 50 }
  };
  mockLocalStorage.setItem("aptivon_mastery_records", JSON.stringify(mockMasteryManyWeak));
  const riskWeak = getBiggestRiskFactor(0, 0);
  console.log("Biggest Risk with 3 weak areas (expected 'Too many weak areas'):", riskWeak);
  if (riskWeak !== "Too many weak areas") {
    throw new Error(`TEST 6 FAILED: Expected 'Too many weak areas', got '${riskWeak}'`);
  }
  console.log("✅ TEST 6 PASSED: Risk factor prioritizing matches logic.");

  // Test 7: Historical Snapshots and Trend Mappings
  console.log("\n--- TEST 7: History Snapshots and Trend Mappings ---");
  // Seed history directly for two separate dates to simulate progression
  const mockHistory = [
    { date: "2026-06-01", readinessScore: 50, passProbability: 45 },
    { date: "2026-06-02", readinessScore: 60, passProbability: 55 }
  ];
  mockLocalStorage.setItem("aptivon_prediction_history", JSON.stringify(mockHistory));
  
  const trendImp = getPredictionTrend();
  console.log("Prediction trend for increasing readiness 50 -> 60 (expected Improving):", trendImp);
  if (trendImp !== "Improving") {
    throw new Error(`TEST 7 FAILED: Expected Improving, got ${trendImp}`);
  }

  // Update history to declining (60 -> 40)
  const mockHistoryDec = [
    { date: "2026-06-01", readinessScore: 60, passProbability: 55 },
    { date: "2026-06-02", readinessScore: 40, passProbability: 40 }
  ];
  mockLocalStorage.setItem("aptivon_prediction_history", JSON.stringify(mockHistoryDec));
  const trendDec = getPredictionTrend();
  console.log("Prediction trend for decreasing readiness 60 -> 40 (expected Declining):", trendDec);
  if (trendDec !== "Declining") {
    throw new Error(`TEST 7 FAILED: Expected Declining, got ${trendDec}`);
  }
  console.log("✅ TEST 7 PASSED: Trend resolution correctly tracks historical shifts.");

  console.log("\n🎉 ALL PASS PREDICTION ENGINE TESTS PASSED SUCCESSFULLY! 🎉");
}

runTests();
