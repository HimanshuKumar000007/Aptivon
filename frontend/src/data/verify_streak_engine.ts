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
  getTodayString,
  addDays,
  loadSessions,
  saveSessions,
  recordStudyActivity,
  calculateCurrentStreak,
  calculateWeeklyConsistency,
  getStreakData,
  getConsistencyLevel,
  getNextMilestone,
  getMissedDaysLast30,
  getStreakAchievements
} from "./streakEngine";

function runTests() {
  console.log("=== STARTING STUDY STREAK & CONSISTENCY ENGINE TESTS ===");

  // Reset storage
  mockLocalStorage.clear();

  const today = getTodayString();
  const yesterday = addDays(today, -1);
  const twoDaysAgo = addDays(today, -2);
  const threeDaysAgo = addDays(today, -3);

  // Test 1: Record single and duplicate activities on the same day
  console.log("\n--- TEST 1: Activity Recording & Duplicate Prevention ---");
  recordStudyActivity("mission");
  recordStudyActivity("quiz"); // duplicate activity today
  recordStudyActivity("revision"); // another duplicate today

  const sessions = loadSessions();
  console.log("Recorded sessions today (expected length 1):", sessions);
  if (sessions.length !== 1 || sessions[0].date !== today || sessions[0].type !== "mission") {
    throw new Error("TEST 1 FAILED: Duplicate activities were recorded for the same day.");
  }
  console.log("✅ TEST 1 PASSED: Duplicate session logging prevented.");

  // Test 2: Current streak calculation for consecutive days
  console.log("\n--- TEST 2: Streak Calculation (Consecutive Days) ---");
  // Seed sessions for today, yesterday, and 2 days ago
  const consecutiveSessions = [
    { date: twoDaysAgo, type: "mission" as const },
    { date: yesterday, type: "quiz" as const },
    { date: today, type: "revision" as const }
  ];
  saveSessions(consecutiveSessions);

  const streak = calculateCurrentStreak(consecutiveSessions);
  console.log("Streak calculated (expected 3):", streak);
  if (streak !== 3) {
    throw new Error("TEST 2 FAILED: Expected streak 3, got " + streak);
  }
  console.log("✅ TEST 2 PASSED: Consecutive day streaks calculated correctly.");

  // Test 3: Streak reset behavior after missing a day
  console.log("\n--- TEST 3: Streak Resetting Check ---");
  // Seed sessions with a gap: yesterday is missing
  const gapSessions = [
    { date: threeDaysAgo, type: "mission" as const },
    { date: twoDaysAgo, type: "quiz" as const }
    // yesterday missing, today missing
  ];
  saveSessions(gapSessions);

  let inactiveStreak = calculateCurrentStreak(gapSessions);
  console.log("Streak with missing yesterday and today (expected 0):", inactiveStreak);
  if (inactiveStreak !== 0) {
    throw new Error("TEST 3 FAILED: Streak should be 0 because both yesterday and today were missed.");
  }

  // Now record activity today -> streak should reset to 1 on study restart
  recordStudyActivity("quiz");
  const statsAfterRestart = getStreakData();
  console.log("Streak stats after study restart:", statsAfterRestart);
  if (statsAfterRestart.currentStreak !== 1) {
    throw new Error("TEST 3 FAILED: Expected streak to reset to 1 upon restarting study, got: " + statsAfterRestart.currentStreak);
  }
  console.log("✅ TEST 3 PASSED: Streak resets appropriately when days are missed.");

  // Test 4: Longest streak high-water mark tracking
  console.log("\n--- TEST 4: Longest Streak Preservation ---");
  // Set longest streak to 5 in store manually, then calculate stats with currentStreak = 1
  const customStoreData = {
    currentStreak: 1,
    longestStreak: 5,
    totalStudyDays: 10,
    lastStudyDate: today,
    weeklyConsistency: 14,
    studyDaysThisMonth: 1
  };
  mockLocalStorage.setItem("aptivon_streak_data", JSON.stringify(customStoreData));

  // Verify that getStreakData returns longestStreak = 5, not resetting it to currentStreak (1)
  const streakStats = getStreakData();
  console.log("Streak stats with high-water mark preservation:", streakStats);
  if (streakStats.longestStreak !== 5) {
    throw new Error("TEST 4 FAILED: Longest streak was overwritten. Expected 5, got " + streakStats.longestStreak);
  }

  // Record consecutive days to test longest streak updating
  // Add yesterday's session to build streak to 2
  const customSessions = [
    { date: yesterday, type: "mission" as const },
    { date: today, type: "mission" as const }
  ];
  saveSessions(customSessions);
  
  recordStudyActivity("quiz"); // Recalculates streak (now 2)
  const statsUpdated = getStreakData();
  console.log("Longest streak stats after incrementing streak to 2 (expected longest 5):", statsUpdated);
  if (statsUpdated.longestStreak !== 5) {
    throw new Error("TEST 4 FAILED: Longest streak should remain 5 since current streak is only 2.");
  }
  console.log("✅ TEST 4 PASSED: Longest streak high-water mark preserved correctly.");

  // Test 5: Weekly Consistency and Level Classification
  console.log("\n--- TEST 5: Weekly Consistency & Quality Levels ---");
  // Seed 5 study days in the last 7 days (today, yesterday, -2, -3, -4)
  const consistencySessions = [
    { date: addDays(today, -4), type: "mission" as const },
    { date: addDays(today, -3), type: "mission" as const },
    { date: addDays(today, -2), type: "mission" as const },
    { date: addDays(today, -1), type: "mission" as const },
    { date: today, type: "mission" as const }
  ];
  saveSessions(consistencySessions);

  const consistencyPct = calculateWeeklyConsistency(consistencySessions);
  console.log("Weekly consistency (expected 5/7 = 71%):", consistencyPct);
  if (consistencyPct !== 71) {
    throw new Error("TEST 5 FAILED: Expected consistency 71%, got " + consistencyPct);
  }

  // Test level mappings
  if (getConsistencyLevel(15) !== "Poor") throw new Error("TEST 5 FAILED: 15% should be Poor");
  if (getConsistencyLevel(45) !== "Fair") throw new Error("TEST 5 FAILED: 45% should be Fair");
  if (getConsistencyLevel(70) !== "Good") throw new Error("TEST 5 FAILED: 70% should be Good");
  if (getConsistencyLevel(85) !== "Excellent") throw new Error("TEST 5 FAILED: 85% should be Excellent");

  console.log("✅ TEST 5 PASSED: Weekly consistency percentage and level classifications match.");

  // Test 6: Milestone detection boundaries
  console.log("\n--- TEST 6: Milestone Progression Calculations ---");
  const m1 = getNextMilestone(1);
  console.log("Milestone for streak 1:", m1);
  if (m1.nextMilestone !== 3 || m1.daysRemaining !== 2) {
    throw new Error("TEST 6 FAILED: Incorrect milestone for streak 1.");
  }

  const m2 = getNextMilestone(14);
  console.log("Milestone for streak 14:", m2);
  if (m2.nextMilestone !== 30 || m2.daysRemaining !== 16) {
    throw new Error("TEST 6 FAILED: Incorrect milestone for streak 14.");
  }

  const m3 = getNextMilestone(105);
  console.log("Milestone for streak 105:", m3);
  if (m3.nextMilestone !== null || m3.daysRemaining !== null) {
    throw new Error("TEST 6 FAILED: Next milestone should be null for streaks above 100.");
  }
  console.log("✅ TEST 6 PASSED: Milestone offsets resolved successfully.");

  // Test 7: Missed days and monthly count (new upgrades)
  console.log("\n--- TEST 7: Monthly studyDays & Missed Days 30 ---");
  // We have 5 sessions in local storage.
  const missedStats = getMissedDaysLast30(consistencySessions);
  console.log("Missed days last 30:", missedStats);
  if (missedStats.studied !== 5 || missedStats.missed !== 25) {
    throw new Error("TEST 7 FAILED: Missed days last 30 calculation incorrect.");
  }

  // Get achievements
  const achievements = getStreakAchievements(35);
  console.log("Achievements list for max streak 35:", achievements);
  if (
    !achievements.find(a => a.milestone === 30)?.unlocked || 
    achievements.find(a => a.milestone === 60)?.unlocked
  ) {
    throw new Error("TEST 7 FAILED: Achievements milestone lock states incorrect.");
  }

  console.log("✅ TEST 7 PASSED: Upgraded metrics computed and verified.");

  console.log("\n🎉 ALL STUDY STREAK & CONSISTENCY ENGINE TESTS PASSED SUCCESSFULLY! 🎉");
}

runTests();
