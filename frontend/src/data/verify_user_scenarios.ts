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

import { recordQuizResult, getOverallMastery } from "./masteryEngine";
import { 
  generateRecommendations, 
  getRecommendedTopic, 
  getStudyPriority, 
  getRecoveryPlan 
} from "./adaptiveEngine";

console.log("=== RUNNING SCENARIO TESTS ===");

// SCENARIO A
mockLocalStorage.clear();
recordQuizResult("Math Foundations", "Math", 35, 100);
recordQuizResult("Reading Foundations", "Reading", 80, 100);
recordQuizResult("Scientific Method", "Science", 90, 100);

console.log("\n--- USER A ---");
console.log("Overall Average Mastery:", getOverallMastery());
console.log("Recommendations:", generateRecommendations());
console.log("Recommended Topic:", getRecommendedTopic());
console.log("Recovery Plan:", getRecoveryPlan());
console.log("Study Priority (from average):", getStudyPriority(getOverallMastery()));

// SCENARIO B
mockLocalStorage.clear();
recordQuizResult("Math Foundations", "Math", 70, 100);
recordQuizResult("Reading Foundations", "Reading", 75, 100);
recordQuizResult("Scientific Method", "Science", 85, 100);

console.log("\n--- USER B ---");
console.log("Overall Average Mastery:", getOverallMastery());
console.log("Recommendations:", generateRecommendations());
console.log("Recommended Topic:", getRecommendedTopic());
console.log("Recovery Plan:", getRecoveryPlan());
console.log("Study Priority (from average):", getStudyPriority(getOverallMastery()));
