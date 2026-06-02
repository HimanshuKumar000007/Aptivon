import {
  getDiagnosticRetestStatus,
  generateRetestQuestions,
  recordRetestResult,
  getRetestHistory,
  resetRetestState,
  getQuizzesSinceLastRetest
} from "./diagnosticRetestEngine";
import { saveMasteryRecords, recordQuizResult, loadMasteryRecords } from "./masteryEngine";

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

console.log("=== STARTING DIAGNOSTIC RETEST ENGINE TESTS ===");

// Helper to assert conditions
function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

// Helper to seed mastery
function seedMastery(topic: string, subject: string, masteryScore: number) {
  const records = loadMasteryRecords();
  records[topic.trim().toLowerCase()] = {
    topic,
    subject,
    attempts: 2,
    correctAnswers: Math.round(masteryScore / 10),
    totalQuestions: 10,
    accuracy: masteryScore,
    masteryScore
  };
  saveMasteryRecords(records);
}

try {
  // Clear state before running
  resetRetestState();
  saveMasteryRecords({});

  console.log("\n--- TEST 1: Default State (No Weak Areas) ---");
  let status = getDiagnosticRetestStatus();
  console.log("Is due (expected false):", status.isDue);
  console.log("Reason:", status.reason);
  assert(status.isDue === false, "Should not be due when no weak areas exist");
  console.log("✅ TEST 1 PASSED");

  console.log("\n--- TEST 2: Seed Weak Area & Check Initial Evaluation ---");
  seedMastery("Fractions Basics", "Math", 45); // Weak area (<= 59)
  status = getDiagnosticRetestStatus();
  console.log("Is due (expected true):", status.isDue);
  console.log("Reason:", status.reason);
  assert(status.isDue === true, "Initial evaluation should be due");
  assert(status.weakAreas.includes("Fractions Basics"), "Fractions Basics should be in weak areas list");
  console.log("✅ TEST 2 PASSED");

  console.log("\n--- TEST 3: Generate Retest Questions (Including Fallback) ---");
  // "Fractions Basics" is defined in questions.ts, but let's also test a fallback by seeding an arbitrary topic
  seedMastery("Decimals Advanced", "Math", 30);
  const questions = generateRetestQuestions();
  console.log("Generated questions count (expected 4):", questions.length);
  assert(questions.length === 4, "Should have 2 questions per weak area (2 topics = 4 questions)");
  
  // Verify structure
  const firstQ = questions[0];
  console.log("First question keys:", Object.keys(firstQ));
  assert(typeof firstQ.id === "number", "Question id must be a number");
  assert(typeof firstQ.question === "string", "Question must be a string");
  assert(Array.isArray(firstQ.options), "Options must be an array");
  assert(typeof firstQ.correct === "number", "Correct answer index must be a number");
  assert(typeof firstQ.explanation === "string", "Explanation must be a string");
  assert(typeof firstQ.topic === "string", "Topic name must be specified");
  console.log("✅ TEST 3 PASSED");

  console.log("\n--- TEST 4: Record Retest Result (Capped Adjustments) ---");
  // Answers mock:
  // "Fractions Basics" (2 questions): 2 correct -> 100% accuracy -> should gain +5 mastery points (45 -> 50)
  // "Decimals Advanced" (2 questions): 0 correct -> 0% accuracy -> should lose -5 mastery points (30 -> 25)
  const answers = [
    { topic: "Fractions Basics", isCorrect: true },
    { topic: "Fractions Basics", isCorrect: true },
    { topic: "Decimals Advanced", isCorrect: false },
    { topic: "Decimals Advanced", isCorrect: false }
  ];

  const result = recordRetestResult(answers);
  console.log("Retest accuracy (expected 50%):", result.accuracy);
  console.log("Improvement Status (expected Stable):", result.improvementStatus);
  console.log("Mastery updates list:", result.masteryUpdates);
  
  assert(result.accuracy === 50, "Accuracy should be 50%");
  assert(result.improvementStatus === "Stable", "Should be Stable overall (+5 and -5 cancel out)");
  assert(result.masteryUpdates["Fractions Basics"].newMastery === 50, "Fractions Basics should increase from 45 to 50");
  assert(result.masteryUpdates["Decimals Advanced"].newMastery === 25, "Decimals Advanced should decrease from 30 to 25");

  // Check state after recording: should not be due now
  status = getDiagnosticRetestStatus();
  console.log("Is due after recording (expected false):", status.isDue);
  assert(status.isDue === false, "Should not be due immediately after retest completion");
  assert(getQuizzesSinceLastRetest() === 0, "Quizzes completed since last retest should reset to 0");
  console.log("✅ TEST 4 PASSED");

  console.log("\n--- TEST 5: Increment Quizzes and Check Due Status ---");
  // Simulate quiz attempts
  recordQuizResult("Math Foundations", "Math", 3, 3);
  recordQuizResult("Math Foundations", "Math", 3, 3);
  
  status = getDiagnosticRetestStatus();
  console.log("Quizzes count (expected 2):", status.quizzesCompletedSinceLastRetest);
  console.log("Is due (expected false):", status.isDue);
  assert(status.isDue === false, "Should not be due with 2 quizzes completed");

  // Simulate third quiz
  recordQuizResult("Math Foundations", "Math", 3, 3);
  status = getDiagnosticRetestStatus();
  console.log("Quizzes count (expected 3):", status.quizzesCompletedSinceLastRetest);
  console.log("Is due (expected true):", status.isDue);
  assert(status.isDue === true, "Should be due after 3+ quizzes completed");
  console.log("✅ TEST 5 PASSED");

  console.log("\n--- TEST 6: Mock Elapsed Days and Check Due Status ---");
  // Reset state and re-record a retest
  resetRetestState();
  recordRetestResult(answers);
  status = getDiagnosticRetestStatus();
  assert(status.isDue === false, "Should be fresh after reset and re-record");

  // Mock date to 10 days ago
  const tenDaysAgo = new Date();
  tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);
  window.localStorage.setItem("aptivon_last_retest_date", tenDaysAgo.toISOString());
  
  status = getDiagnosticRetestStatus();
  console.log("Is due after 10 days (expected true):", status.isDue);
  console.log("Reason:", status.reason);
  assert(status.isDue === true, "Should be due after 7+ days elapsed");
  console.log("✅ TEST 6 PASSED");

  console.log("\n--- TEST 7: History Log Analysis ---");
  const history = getRetestHistory();
  console.log("History records loaded:", history.length);
  assert(history.length === 1, "Should have 1 record in history after reset");
  console.log("Latest history entry:", history[0]);
  assert(history[0].improvementStatus === "Stable", "Retest entry status should match");
  console.log("✅ TEST 7 PASSED");

  console.log("\n🎉 ALL DIAGNOSTIC RETEST TESTS PASSED SUCCESSFULLY! 🎉");

} catch (e: any) {
  console.error("\n❌ A TEST FAILING ENCOUNTERED:");
  console.error(e.message);
  process.exit(1);
}
