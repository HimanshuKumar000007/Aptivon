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
  scheduleRevision,
  saveRevisionItem,
  getRevisionQueue,
  getTodaysRevisionQueue,
  getOverdueRevisionQueue,
  completeRevision,
  getRevisionStats,
  getTodayString,
  addDays
} from "./revisionEngine";
import { recordQuizResult } from "./masteryEngine";

function runTests() {
  console.log("=== STARTING SMART REVISION SCHEDULER ENGINE TESTS ===");

  // Reset storage
  mockLocalStorage.clear();

  // Test 1: Review interval and priority assignment matching mastery brackets
  console.log("\n--- TEST 1: Revision Interval & Priority Bounds Check ---");
  
  const highRev = scheduleRevision("Percentages", "Math", 35);
  console.log("Mastery 35%:", highRev);
  if (highRev.priority !== "high" || highRev.daysUntilReview !== 1) {
    throw new Error("TEST 1 FAILED: Expected priority 'high' and daysUntilReview 1 for mastery 35.");
  }

  const medRev = scheduleRevision("Fractions Basics", "Math", 50);
  console.log("Mastery 50%:", medRev);
  if (medRev.priority !== "medium" || medRev.daysUntilReview !== 3) {
    throw new Error("TEST 1 FAILED: Expected priority 'medium' and daysUntilReview 3 for mastery 50.");
  }

  const lowRev1 = scheduleRevision("Reading Foundations", "Reading", 70);
  console.log("Mastery 70%:", lowRev1);
  if (lowRev1.priority !== "low" || lowRev1.daysUntilReview !== 7) {
    throw new Error("TEST 1 FAILED: Expected priority 'low' and daysUntilReview 7 for mastery 70.");
  }

  const lowRev2 = scheduleRevision("Science Inquiry", "Science", 90);
  console.log("Mastery 90%:", lowRev2);
  if (lowRev2.priority !== "low" || lowRev2.daysUntilReview !== 14) {
    throw new Error("TEST 1 FAILED: Expected priority 'low' and daysUntilReview 14 for mastery 90.");
  }

  console.log("✅ TEST 1 PASSED: Intervals and priorities mapped correctly.");

  // Test 2: Local storage persistence and duplicate prevention / update
  console.log("\n--- TEST 2: LocalStorage & Duplicate Handling ---");
  mockLocalStorage.clear();

  const item1 = scheduleRevision("Percentages", "Math", 35);
  saveRevisionItem(item1);

  let queue = getRevisionQueue();
  if (queue.length !== 1 || queue[0].topic !== "Percentages") {
    throw new Error("TEST 2 FAILED: Item not saved or loaded correctly.");
  }

  // Update item with new quiz result (higher mastery)
  const item1Updated = scheduleRevision("Percentages", "Math", 55);
  // Simulating previous reviews
  item1Updated.reviewCount = 2;
  item1Updated.lastReviewedAt = "2026-06-01";
  saveRevisionItem(item1Updated);

  queue = getRevisionQueue();
  if (queue.length !== 1 || queue[0].mastery !== 55 || queue[0].reviewCount !== 2 || queue[0].lastReviewedAt !== "2026-06-01") {
    throw new Error("TEST 2 FAILED: Existing topic was not updated in place or statistics were lost. " + JSON.stringify(queue));
  }

  console.log("✅ TEST 2 PASSED: LocalStorage saving and duplicates update correctly.");

  // Test 3: Multi-criteria queue sorting (Due today, high priority, lowest mastery)
  console.log("\n--- TEST 3: Queue Sorting & Due Filtering Check ---");
  mockLocalStorage.clear();

  const today = getTodayString();

  // Create four items:
  // Item A: Due today, low priority, mastery 70 (Reading)
  const itemA = scheduleRevision("Reading", "Reading", 70);
  itemA.reviewDate = today;
  saveRevisionItem(itemA);

  // Item B: Due today, high priority, mastery 30 (Math)
  const itemB = scheduleRevision("Math", "Math", 30);
  itemB.reviewDate = today;
  saveRevisionItem(itemB);

  // Item C: Due today, high priority, mastery 35 (Algebra)
  const itemC = scheduleRevision("Algebra", "Math", 35);
  itemC.reviewDate = today;
  saveRevisionItem(itemC);

  // Item D: Future (not due), high priority, mastery 25 (Science)
  const itemD = scheduleRevision("Science", "Science", 25);
  itemD.reviewDate = addDays(today, 2);
  saveRevisionItem(itemD);

  queue = getRevisionQueue();
  console.log("Sorted Queue:", queue.map(i => ({ topic: i.topic, due: i.reviewDate <= today, priority: i.priority, mastery: i.mastery })));

  // Sorting expectation:
  // 1. Due today first: B, C, A before D
  // 2. High priority due items first: B, C before A
  // 3. Lowest mastery among B and C first: B (30) before C (35)
  // Final Order: Math (B), Algebra (C), Reading (A), Science (D)
  if (
    queue[0].topic !== "Math" ||
    queue[1].topic !== "Algebra" ||
    queue[2].topic !== "Reading" ||
    queue[3].topic !== "Science"
  ) {
    throw new Error("TEST 3 FAILED: Queue sorting did not respect due status, priority, and mastery order.");
  }

  // Todays queue expectation: only due today items (B, C, A)
  const todayQueue = getTodaysRevisionQueue();
  console.log("Today's Queue:", todayQueue.map(i => i.topic));
  if (todayQueue.length !== 3 || todayQueue.some(i => i.topic === "Science")) {
    throw new Error("TEST 3 FAILED: Today's queue filtering failed.");
  }

  console.log("✅ TEST 3 PASSED: Queue sorted and filtered correctly.");

  // Test 4: Overdue queue tracking (getOverdueRevisionQueue)
  console.log("\n--- TEST 4: Overdue Items Sorting (Most Overdue First) ---");
  mockLocalStorage.clear();

  // Create overdue items:
  // Item 1: Due yesterday (May 31)
  const overdue1 = scheduleRevision("Fractions", "Math", 50);
  overdue1.reviewDate = addDays(today, -1);
  saveRevisionItem(overdue1);

  // Item 2: Due 5 days ago (May 27)
  const overdue2 = scheduleRevision("Decimals", "Math", 55);
  overdue2.reviewDate = addDays(today, -5);
  saveRevisionItem(overdue2);

  // Item 3: Due today (June 1)
  const dueToday = scheduleRevision("Graphs", "Math", 45);
  dueToday.reviewDate = today;
  saveRevisionItem(dueToday);

  const overdueQueue = getOverdueRevisionQueue();
  console.log("Overdue queue (expected oldest first):", overdueQueue.map(i => ({ topic: i.topic, date: i.reviewDate })));

  if (overdueQueue.length !== 2) {
    throw new Error("TEST 4 FAILED: Expected exactly 2 overdue items, got " + overdueQueue.length);
  }

  // Expect Decimals (5 days ago) then Fractions (1 day ago)
  if (overdueQueue[0].topic !== "Decimals" || overdueQueue[1].topic !== "Fractions") {
    throw new Error("TEST 4 FAILED: Overdue items not sorted correctly (most overdue first).");
  }

  console.log("✅ TEST 4 PASSED: Overdue tracking works correctly.");

  // Test 5: completeRevision() logic and statistics
  console.log("\n--- TEST 5: completeRevision & Stats Bounds Check ---");
  mockLocalStorage.clear();

  // Seed mastery records in local storage
  const masteryMock = {
    "fractions": {
      topic: "Fractions",
      subject: "Math",
      attempts: 2,
      correctAnswers: 18,
      totalQuestions: 20,
      accuracy: 90,
      masteryScore: 90 // high mastery
    }
  };
  mockLocalStorage.setItem("aptivon_mastery_records", JSON.stringify(masteryMock));

  const revisionItem = scheduleRevision("Fractions", "Math", 40); // Scheduled initially with low mastery
  revisionItem.reviewDate = today;
  saveRevisionItem(revisionItem);

  let stats = getRevisionStats();
  console.log("Initial Stats:", stats);
  if (stats.dueToday !== 1 || stats.totalScheduled !== 1) {
    throw new Error("TEST 5 FAILED: Initial stats count incorrect.");
  }

  // Complete revision
  completeRevision("Fractions");

  const updatedQueue = getRevisionQueue();
  const updatedItem = updatedQueue[0];
  console.log("Completed item details:", updatedItem);

  // Checks:
  // 1. reviewCount = 1
  // 2. lastReviewedAt = today
  // 3. mastery updated to 90 (from mastery records)
  // 4. reviewDate rescheduled to today + 14 days (since mastery is 90)
  const expectedReschedDate = addDays(today, 14);
  if (
    updatedItem.reviewCount !== 1 ||
    updatedItem.lastReviewedAt !== today ||
    updatedItem.mastery !== 90 ||
    updatedItem.reviewDate !== expectedReschedDate ||
    updatedItem.daysUntilReview !== 14
  ) {
    throw new Error("TEST 5 FAILED: Rescheduling variables computed incorrectly.");
  }

  stats = getRevisionStats();
  console.log("Updated Stats:", stats);
  if (stats.dueToday !== 0 || stats.totalScheduled !== 1) {
    throw new Error("TEST 5 FAILED: Updated stats count incorrect.");
  }

  console.log("✅ TEST 5 PASSED: Rescheduling and stats are working correctly.");

  // Test 6: recordQuizResult integration
  console.log("\n--- TEST 6: recordQuizResult Integration Check ---");
  mockLocalStorage.clear();

  // Trigger quiz result recording
  recordQuizResult("Slope", "Math", 1, 5); // 20% mastery (critical)

  const finalQueue = getRevisionQueue();
  console.log("Automatically scheduled item:", finalQueue[0]);

  if (finalQueue.length !== 1 || finalQueue[0].topic !== "Slope" || finalQueue[0].priority !== "high") {
    throw new Error("TEST 6 FAILED: recordQuizResult did not automatically schedule a revision item in the queue.");
  }

  console.log("✅ TEST 6 PASSED: Integration with masteryEngine verified.");

  console.log("\n🎉 ALL SMART REVISION SCHEDULER ENGINE TESTS PASSED SUCCESSFULLY! 🎉");
}

runTests();
