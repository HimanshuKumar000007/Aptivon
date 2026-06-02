import { getQuestionsByTopic, checkAnswer, calculateQuizResult, isQuizPassed } from "./quizEngine";

function runTests() {
  console.log("=== STARTING QUIZ ENGINE TESTS ===");

  // Test 1: Question loading
  console.log("\n--- TEST 1: Question Loading ---");
  const mathQuestions = getQuestionsByTopic("Math Foundations");
  console.log(`Loaded ${mathQuestions.length} questions for 'Math Foundations'`);
  if (mathQuestions.length !== 4) {
    throw new Error(`TEST 1 FAILED: Expected 4 questions, but got ${mathQuestions.length}`);
  }
  if (mathQuestions[0].topic !== "Math Foundations") {
    throw new Error(`TEST 1 FAILED: Incorrect topic mapping: ${mathQuestions[0].topic}`);
  }

  // Test 1.1: Case-insensitivity check
  const mathIntroQuestions = getQuestionsByTopic("math intro");
  console.log(`Loaded ${mathIntroQuestions.length} questions for 'math intro' (case-insensitive check)`);
  if (mathIntroQuestions.length !== 4) {
    throw new Error("TEST 1.1 FAILED: Case-insensitive topic loading failed.");
  }

  // Test 1.2: Fallback checking
  const unknownQuestions = getQuestionsByTopic("Super Advanced Calculus");
  console.log(`Loaded ${unknownQuestions.length} questions for unmapped topic 'Super Advanced Calculus'`);
  if (unknownQuestions.length !== 3) {
    throw new Error(`TEST 1.2 FAILED: Expected 3 fallback questions, but got ${unknownQuestions.length}`);
  }
  console.log("✅ TEST 1 PASSED: Question loading working correctly.");

  // Test 2: Answer validation & explanation checking
  console.log("\n--- TEST 2: Answer Validation & Explanation ---");
  const question = mathQuestions[0]; // What is 5 + 7? options: ["10", "12", "15", "18"] Correct: "12"
  const check1 = checkAnswer(question, "12");
  console.log("Checking answer '12':", check1);
  if (!check1.isCorrect) {
    throw new Error("TEST 2 FAILED: Expected answer '12' to be correct.");
  }
  if (check1.explanation !== "5 + 7 equals 12.") {
    throw new Error(`TEST 2 FAILED: Explanation text does not match: ${check1.explanation}`);
  }

  const check2 = checkAnswer(question, "15");
  console.log("Checking answer '15':", check2);
  if (check2.isCorrect) {
    throw new Error("TEST 2 FAILED: Expected answer '15' to be incorrect.");
  }
  console.log("✅ TEST 2 PASSED: Answer checking and explanations are correct.");

  // Test 3: Score & accuracy calculation
  console.log("\n--- TEST 3: Score & Accuracy Calculation ---");
  // Simulating a quiz result with 3 correct and 1 incorrect (accuracy = 75%)
  const mockAnswers = [
    { isCorrect: true },
    { isCorrect: true },
    { isCorrect: false },
    { isCorrect: true }
  ];
  const result = calculateQuizResult(mockAnswers);
  console.log("Calculated results:", result);
  if (result.totalQuestions !== 4) {
    throw new Error(`TEST 3 FAILED: Expected total 4, but got ${result.totalQuestions}`);
  }
  if (result.correctAnswers !== 3) {
    throw new Error(`TEST 3 FAILED: Expected 3 correct, but got ${result.correctAnswers}`);
  }
  if (result.incorrectAnswers !== 1) {
    throw new Error(`TEST 3 FAILED: Expected 1 incorrect, but got ${result.incorrectAnswers}`);
  }
  if (result.accuracy !== 75) {
    throw new Error(`TEST 3 FAILED: Expected accuracy 75%, but got ${result.accuracy}%`);
  }
  console.log("✅ TEST 3 PASSED: Score and accuracy calculated correctly.");

  // Test 4: Pass rule & Fail rule
  console.log("\n--- TEST 4: Pass/Fail Thresholds ---");
  const passedResult = isQuizPassed(75);
  const failedResult = isQuizPassed(66);
  console.log(`Checking threshold: 75% -> passed: ${passedResult}, 66% -> passed: ${failedResult}`);
  if (!passedResult) {
    throw new Error("TEST 4 FAILED: Expected 75% to pass.");
  }
  if (failedResult) {
    throw new Error("TEST 4 FAILED: Expected 66% to fail.");
  }
  console.log("✅ TEST 4 PASSED: Threshold rule enforced correctly.");

  console.log("\n🎉 ALL IN-MEMORY QUIZ ENGINE TESTS PASSED SUCCESSFULLY! 🎉");
}

runTests();
