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
  analyzeTopic, 
  getWeakAreas, 
  getStrongAreas, 
  getImprovementPriority,
  getWeakSubjects
} from "./weakAreaEngine";

function runTests() {
  console.log("=== STARTING WEAK AREA DETECTION ENGINE TESTS ===");

  // Reset storage mock
  mockLocalStorage.clear();

  // Test 1: Classification boundaries & Risk Levels
  console.log("\n--- TEST 1: Classification & Risk Boundary Mapping ---");
  const test1 = analyzeTopic("Percentages", 32); // weak, high risk
  const test2 = analyzeTopic("Fractions Basics", 45); // weak, medium risk
  const test3 = analyzeTopic("Linear Equations", 70); // average, low risk
  const test4 = analyzeTopic("Math Foundations", 92); // strong, low risk

  console.log("Percentages (32):", test1);
  console.log("Fractions Basics (45):", test2);
  console.log("Linear Equations (70):", test3);
  console.log("Math Foundations (92):", test4);

  if (test1.category !== "weak" || test1.riskLevel !== "high") {
    throw new Error("TEST 1 FAILED: Expected category 'weak' and risk 'high' for score 32");
  }
  if (test2.category !== "weak" || test2.riskLevel !== "medium") {
    throw new Error("TEST 1 FAILED: Expected category 'weak' and risk 'medium' for score 45");
  }
  if (test3.category !== "average" || test3.riskLevel !== "low") {
    throw new Error("TEST 1 FAILED: Expected category 'average' and risk 'low' for score 70");
  }
  if (test4.category !== "strong" || test4.riskLevel !== "low") {
    throw new Error("TEST 1 FAILED: Expected category 'strong' and risk 'low' for score 92");
  }
  console.log("✅ TEST 1 PASSED: Categorization and Risk Mapping match constraints.");

  // Test 2: Sorting weak areas (weakest first)
  console.log("\n--- TEST 2: Weak Area Sorting Check ---");
  // Seed storage
  recordQuizResult("Topic A", "Math", 1, 4); // 25% -> weak, high risk
  recordQuizResult("Topic B", "Math", 2, 4); // 50% -> weak, medium risk
  recordQuizResult("Topic C", "Science", 3, 4); // 75% -> average, low risk
  recordQuizResult("Topic D", "Reading", 4, 4); // 100% -> strong, low risk
  
  const weakAreas = getWeakAreas();
  console.log("Retrieved weak areas:", weakAreas);
  if (weakAreas.length !== 2) {
    throw new Error(`TEST 2 FAILED: Expected 2 weak areas, got ${weakAreas.length}`);
  }
  if (weakAreas[0].topic !== "Topic A" || weakAreas[1].topic !== "Topic B") {
    throw new Error("TEST 2 FAILED: Weak areas sorting order is incorrect. Expected Topic A first.");
  }
  console.log("✅ TEST 2 PASSED: Weak areas correctly filtered and sorted ascending.");

  // Test 3: Sorting strong areas (strongest first)
  console.log("\n--- TEST 3: Strong Area Sorting Check ---");
  recordQuizResult("Topic E", "Reading", 9, 10); // 90% -> strong, low risk
  
  const strongAreas = getStrongAreas();
  console.log("Retrieved strong areas:", strongAreas);
  if (strongAreas.length !== 2) {
    throw new Error(`TEST 3 FAILED: Expected 2 strong areas, got ${strongAreas.length}`);
  }
  if (strongAreas[0].topic !== "Topic D" || strongAreas[1].topic !== "Topic E") {
    throw new Error("TEST 3 FAILED: Strong areas sorting order is incorrect. Expected Topic D (100) first.");
  }
  console.log("✅ TEST 3 PASSED: Strong areas correctly filtered and sorted descending.");

  // Test 4: Improvement priority limit
  console.log("\n--- TEST 4: Improvement Priorities Cap ---");
  recordQuizResult("Topic F", "Science", 0, 4); // 0% -> weak, high risk
  
  const priorities = getImprovementPriority();
  console.log("Retrieved priorities (Cap 3):", priorities);
  if (priorities.length !== 3) {
    throw new Error(`TEST 4 FAILED: Expected exactly 3 priorities, got ${priorities.length}`);
  }
  if (priorities[0].topic !== "Topic F" || priorities[1].topic !== "Topic A" || priorities[2].topic !== "Topic B") {
    throw new Error("TEST 4 FAILED: Top 3 priorities ordering or capping is incorrect.");
  }
  console.log("✅ TEST 4 PASSED: Improvement priorities cap of 3 working correctly.");

  // Test 5: getWeakSubjects() calculations
  console.log("\n--- TEST 5: Subject Weakness Sorting Check ---");
  // Math: Topic A (25) + Topic B (50) -> 75 / 2 = 38% (Weak)
  // Reading: Topic D (100) + Topic E (90) -> 190 / 2 = 95% (Strong)
  // Science: Topic C (75) + Topic F (0) -> 75 / 2 = 38% (Weak)
  // Social Studies: no data -> null (Excluded)
  const weakSubjects = getWeakSubjects();
  console.log("Retrieved weak subjects:", weakSubjects);
  
  if (weakSubjects.length !== 2) {
    throw new Error(`TEST 5 FAILED: Expected 2 weak subjects, got ${weakSubjects.length}`);
  }
  // Math and Science are both 38%. Math (M-A-T-H) and Science (S-C-I-E-N-C-E) should both be included.
  const subjectsList = weakSubjects.map(s => s.subject);
  if (!subjectsList.includes("Math") || !subjectsList.includes("Science")) {
    throw new Error("TEST 5 FAILED: Expected Math and Science to be listed as weak subjects.");
  }
  console.log("✅ TEST 5 PASSED: Weak subjects compiled and sorted correctly.");

  console.log("\n🎉 ALL WEAK AREA DETECTION TESTS PASSED SUCCESSFULLY! 🎉");
}

runTests();
