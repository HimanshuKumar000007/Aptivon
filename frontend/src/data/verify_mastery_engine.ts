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

import { 
  recordQuizResult, 
  getTopicMastery, 
  getSubjectMastery, 
  getOverallMastery,
  calculateMastery
} from "./masteryEngine";

function runTests() {
  console.log("=== STARTING MASTERY ENGINE TESTS ===");

  // Reset local storage mock
  mockLocalStorage.clear();

  // Test 1: Empty state values
  console.log("\n--- TEST 1: Empty state ratings ---");
  const initialMath = getSubjectMastery("Math");
  const initialReading = getSubjectMastery("Reading");
  const initialOverall = getOverallMastery();

  console.log("Initial Math subject score (expected null):", initialMath);
  console.log("Initial Reading subject score (expected null):", initialReading);
  console.log("Initial Overall readiness (expected null):", initialOverall);

  if (initialMath !== null || initialReading !== null || initialOverall !== null) {
    throw new Error("TEST 1 FAILED: Empty states should return null (No Data Yet)");
  }
  console.log("✅ TEST 1 PASSED: Empty state successfully returns null.");

  // Test 2: Calculate mastery accuracy rounding check
  console.log("\n--- TEST 2: Rounding math validation ---");
  const roundUp = calculateMastery(2, 3); // 66.6% -> 67%
  const roundDown = calculateMastery(1, 3); // 33.3% -> 33%
  console.log("2/3 score (expected 67):", roundUp);
  console.log("1/3 score (expected 33):", roundDown);
  
  if (roundUp !== 67 || roundDown !== 33) {
    throw new Error("TEST 2 FAILED: Mastery calculation rounding incorrect.");
  }
  console.log("✅ TEST 2 PASSED: Accuracy calculation rounded correctly.");

  // Test 3: Record quiz results
  console.log("\n--- TEST 3: Quiz result recording & persistence ---");
  recordQuizResult("Math Foundations", "Math", 3, 4); // 75% Math Foundations
  const mathFoundationsMastery = getTopicMastery("Math Foundations");
  console.log("Math Foundations mastery (expected 75):", mathFoundationsMastery);
  
  if (mathFoundationsMastery !== 75) {
    throw new Error(`TEST 3 FAILED: Expected Math Foundations score 75, got ${mathFoundationsMastery}`);
  }
  console.log("✅ TEST 3 PASSED: Quiz result recorded and retrieved correctly.");

  // Test 4: Subject average tracking
  console.log("\n--- TEST 4: Subject average calculation ---");
  // Record another math topic
  recordQuizResult("Fractions Basics", "Math", 4, 4); // 100% Fractions Basics
  
  const fractionsMastery = getTopicMastery("Fractions Basics");
  const mathSubjectMastery = getSubjectMastery("Math"); // Average of Math Foundations (75) and Fractions Basics (100) -> 88%
  
  console.log("Fractions Basics mastery (expected 100):", fractionsMastery);
  console.log("Math subject mastery (expected 88):", mathSubjectMastery);

  if (fractionsMastery !== 100 || mathSubjectMastery !== 88) {
    throw new Error(`TEST 4 FAILED: Fractions ${fractionsMastery} or Math Subject Mastery ${mathSubjectMastery} calculation error.`);
  }
  console.log("✅ TEST 4 PASSED: Subject average tracked correctly.");

  // Test 5: Overall readiness excluding unattempted subjects
  console.log("\n--- TEST 5: Overall readiness excluding unattempted ---");
  // At this point, only Math has data (88). Reading, Science, Social Studies are null (no attempts).
  // Overall readiness should be the average of subjects with data (Math only) -> 88%.
  const overall1 = getOverallMastery();
  console.log("Overall score with only Math data (expected 88):", overall1);
  if (overall1 !== 88) {
    throw new Error(`TEST 5 FAILED: Expected overall 88, but got ${overall1}`);
  }

  // Record a Reading quiz result
  recordQuizResult("Reading Foundations", "Reading", 2, 4); // 50% Reading Foundations
  const readingMastery = getSubjectMastery("Reading"); // 50%
  const overall2 = getOverallMastery(); // Math (88) + Reading (50) -> 138 / 2 = 69%
  
  console.log("Reading subject mastery (expected 50):", readingMastery);
  console.log("Overall score with Math (88) and Reading (50) data (expected 69):", overall2);
  
  if (readingMastery !== 50 || overall2 !== 69) {
    throw new Error(`TEST 5 FAILED: Reading ${readingMastery} or Overall ${overall2} calculation error.`);
  }
  console.log("✅ TEST 5 PASSED: Overall score averages active subjects only.");

  // Test 6: Cumulative score updates
  console.log("\n--- TEST 6: Cumulative attempts scoring check ---");
  // Retake Math Foundations: 4/4 correct. 
  // Math Foundations previous: 3/4. Total correct: 3 + 4 = 7. Total questions: 4 + 4 = 8.
  // Cumulative accuracy: 7/8 = 87.5% -> 88%
  recordQuizResult("Math Foundations", "Math", 4, 4);
  const updatedMathFoundations = getTopicMastery("Math Foundations");
  console.log("Cumulative Math Foundations mastery (expected 88):", updatedMathFoundations);
  
  if (updatedMathFoundations !== 88) {
    throw new Error(`TEST 6 FAILED: Expected cumulative score of 88, got ${updatedMathFoundations}`);
  }
  console.log("✅ TEST 6 PASSED: Cumulative attempts accumulate correctly.");

  console.log("\n🎉 ALL MASTERY ENGINE TESTS PASSED SUCCESSFULLY! 🎉");
}

runTests();
