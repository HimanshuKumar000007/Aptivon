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
  getXPForLevel,
  calculateLevel,
  getXPData,
  saveXPData,
  getAchievements,
  saveAchievements,
  getStats,
  saveStats,
  incrementStat,
  addXP,
  getLevelInfo,
  unlockAchievement,
  checkAchievements,
  getAchievementCompletion,
  getRecentAchievements,
  resetGamificationData
} from "./gamificationEngine";

function runTests() {
  console.log("=== STARTING GAMIFICATION ENGINE TESTS ===");

  // Reset storage
  mockLocalStorage.clear();
  resetGamificationData();

  // Test 1: Level Threshold Calculations
  console.log("\n--- TEST 1: Level Threshold Calculations ---");
  const level1 = getXPForLevel(1);
  const level2 = getXPForLevel(2);
  const level3 = getXPForLevel(3);
  const level4 = getXPForLevel(4);
  const level5 = getXPForLevel(5);
  const level6 = getXPForLevel(6);
  const level7 = getXPForLevel(7);
  const level8 = getXPForLevel(8);

  console.log("Level 1 start XP (expected 0):", level1);
  console.log("Level 2 start XP (expected 100):", level2);
  console.log("Level 3 start XP (expected 250):", level3);
  console.log("Level 4 start XP (expected 450):", level4);
  console.log("Level 5 start XP (expected 700):", level5);
  console.log("Level 6 start XP (expected 1000):", level6);
  console.log("Level 7 start XP (expected 2500):", level7); // 1000 + 6 * 250
  console.log("Level 8 start XP (expected 4250):", level8); // 2500 + 7 * 250

  if (level1 !== 0 || level2 !== 100 || level3 !== 250 || level4 !== 450 || level5 !== 700 || level6 !== 1000 || level7 !== 2500 || level8 !== 4250) {
    throw new Error("TEST 1 FAILED: Level boundary thresholds are computed incorrectly.");
  }
  console.log("✅ TEST 1 PASSED: Threshold calculations verified.");

  // Test 2: Calculate Level from XP
  console.log("\n--- TEST 2: Calculate Level from XP ---");
  if (calculateLevel(-10) !== 1) throw new Error("TEST 2 FAILED: Negative XP should return level 1");
  if (calculateLevel(0) !== 1) throw new Error("TEST 2 FAILED: 0 XP should return level 1");
  if (calculateLevel(50) !== 1) throw new Error("TEST 2 FAILED: 50 XP should return level 1");
  if (calculateLevel(100) !== 2) throw new Error("TEST 2 FAILED: 100 XP should return level 2");
  if (calculateLevel(240) !== 2) throw new Error("TEST 2 FAILED: 240 XP should return level 2");
  if (calculateLevel(250) !== 3) throw new Error("TEST 2 FAILED: 250 XP should return level 3");
  if (calculateLevel(800) !== 5) throw new Error("TEST 2 FAILED: 800 XP should return level 5");
  if (calculateLevel(1000) !== 6) throw new Error("TEST 2 FAILED: 1000 XP should return level 6");
  if (calculateLevel(2499) !== 6) throw new Error("TEST 2 FAILED: 2499 XP should return level 6");
  if (calculateLevel(2500) !== 7) throw new Error("TEST 2 FAILED: 2500 XP should return level 7");
  if (calculateLevel(4300) !== 8) throw new Error("TEST 2 FAILED: 4300 XP should return level 8");

  console.log("✅ TEST 2 PASSED: calculateLevel mapping is correct.");

  // Test 3: LevelInfo relative percentages
  console.log("\n--- TEST 3: LevelInfo & Relative Percentages ---");
  saveXPData({ totalXP: 520, currentLevel: 4 });
  const info = getLevelInfo();
  console.log("LevelInfo for 520 XP:", info);
  // Level 4 starts at 450, level 5 starts at 700. Range is 250.
  // 520 is 70 XP into level 4. 70 / 250 = 28%.
  if (info.currentLevel !== 4 || info.currentXP !== 520 || info.nextLevelXP !== 700 || info.progressPercent !== 28) {
    throw new Error("TEST 3 FAILED: Incorrect LevelInfo structure or percentage calculation. Got " + JSON.stringify(info));
  }
  console.log("✅ TEST 3 PASSED: LevelInfo fields and percentage math verified.");

  // Test 4: Adding XP & Level Up Checks
  console.log("\n--- TEST 4: addXP & Level-up Event Triggering ---");
  saveXPData({ totalXP: 80, currentLevel: 1 });
  
  const result1 = addXP(10); // total: 90, level: 1
  console.log("Result for adding 10 XP (no level-up expected):", result1);
  if (result1.levelUp || result1.newLevel !== 1 || getXPData().totalXP !== 90) {
    throw new Error("TEST 4 FAILED: Incorrect state after addXP without levelUp.");
  }
  
  const result2 = addXP(15); // total: 105, level: 2
  console.log("Result for adding 15 XP (level-up expected to L2):", result2);
  if (!result2.levelUp || result2.newLevel !== 2 || getXPData().totalXP !== 105 || getXPData().currentLevel !== 2) {
    throw new Error("TEST 4 FAILED: Incorrect state after levelUp event.");
  }
  console.log("✅ TEST 4 PASSED: addXP and level-up detection work perfectly.");

  // Test 5: Increment Activity Stats
  console.log("\n--- TEST 5: Increment Activity Stats ---");
  resetGamificationData();
  incrementStat("missionsCompleted");
  incrementStat("quizzesPassed", 5);
  incrementStat("revisionsCompleted", 10);
  
  const stats = getStats();
  console.log("Stats state:", stats);
  if (stats.missionsCompleted !== 1 || stats.quizzesPassed !== 5 || stats.revisionsCompleted !== 10) {
    throw new Error("TEST 5 FAILED: Activity statistics incremented incorrectly.");
  }
  console.log("✅ TEST 5 PASSED: incrementStat function works.");

  // Test 6: Achievement auto-unlock triggers
  console.log("\n--- TEST 6: Achievement Auto-Unlocks & Streaks ---");
  resetGamificationData();
  
  // Set up mock streak data in localStorage
  const mockStreak = {
    currentStreak: 3,
    longestStreak: 8, // Triggers 3-day and 7-day streak achievements
    totalStudyDays: 10,
    lastStudyDate: "2026-06-01",
    weeklyConsistency: 80,
    studyDaysThisMonth: 10
  };
  mockLocalStorage.setItem("aptivon_streak_data", JSON.stringify(mockStreak));
  mockLocalStorage.setItem("aptivon_study_sessions", JSON.stringify([]));

  // Seed some stats and XP data
  saveXPData({ totalXP: 750, currentLevel: 5 }); // Triggers Level 5 achievement
  saveStats({
    missionsCompleted: 1, // Triggers FIRST_MISSION
    quizzesPassed: 2, // No quiz master
    revisionsCompleted: 3 // No revision warrior
  });

  const newlyUnlocked = checkAchievements();
  console.log("Newly unlocked achievements in scan:", newlyUnlocked);
  
  // Expected unlocks: FIRST_MISSION, CONSISTENCY_STARTER, WEEKLY_CHAMPION, LEVEL_5
  // Note: WEEKLY_CHAMPION gives a +50 XP bonus, which should increase totalXP to 800.
  const afterScanAchievements = getAchievements();
  console.log("Unlocked achievements:");
  afterScanAchievements.forEach(a => {
    if (a.unlocked) console.log(` - [${a.category.toUpperCase()}] ${a.title} (${a.rarity})`);
  });

  const unlockedIds = afterScanAchievements.filter(a => a.unlocked).map(a => a.id);
  if (
    !unlockedIds.includes("FIRST_MISSION") ||
    !unlockedIds.includes("CONSISTENCY_STARTER") ||
    !unlockedIds.includes("WEEKLY_CHAMPION") ||
    !unlockedIds.includes("LEVEL_5") ||
    unlockedIds.includes("QUIZ_MASTER") ||
    unlockedIds.includes("REVISION_WARRIOR") ||
    unlockedIds.includes("LEVEL_10")
  ) {
    throw new Error("TEST 6 FAILED: Auto-unlock achievements checks triggered incorrect unlocks: " + JSON.stringify(unlockedIds));
  }

  // Confirm streak bonus XP (+50 XP for WEEKLY_CHAMPION) was awarded
  const xpInfo = getXPData();
  console.log("XP Data after scan (expected 800):", xpInfo.totalXP);
  if (xpInfo.totalXP !== 800) {
    throw new Error("TEST 6 FAILED: XP streak bonus was not awarded. Expected 800, got: " + xpInfo.totalXP);
  }

  // Ensure duplicate checkAchievements scans do not re-award XP or re-unlock
  const secondScan = checkAchievements();
  console.log("Second scan unlocks (expected empty):", secondScan);
  if (secondScan.length > 0) {
    throw new Error("TEST 6 FAILED: Double unlocks/bonuses detected on duplicate check.");
  }
  if (getXPData().totalXP !== 800) {
    throw new Error("TEST 6 FAILED: Streak XP bonus was double-awarded on duplicate scan.");
  }

  console.log("✅ TEST 6 PASSED: Auto-unlock triggers and XP bonuses verified.");

  // Test 7: Achievement Completion Ratios
  console.log("\n--- TEST 7: getAchievementCompletion Ratios ---");
  const completion = getAchievementCompletion();
  console.log("Completion stats:", completion);
  // Unlocked 4 out of 8 achievements = 50%
  if (completion.unlocked !== 4 || completion.total !== 8 || completion.percentage !== 50) {
    throw new Error("TEST 7 FAILED: Incorrect completion ratios. Got: " + JSON.stringify(completion));
  }
  console.log("✅ TEST 7 PASSED: Achievement completion percentage checks pass.");

  // Test 8: Recent Achievements Sorting
  console.log("\n--- TEST 8: getRecentAchievements Sorting ---");
  // Update unlockedAt timestamps manually to test sorting
  const achievements = getAchievements();
  achievements.find(a => a.id === "FIRST_MISSION")!.unlockedAt = "2026-06-02T10:00:00.000Z";
  achievements.find(a => a.id === "CONSISTENCY_STARTER")!.unlockedAt = "2026-06-02T10:15:00.000Z";
  achievements.find(a => a.id === "WEEKLY_CHAMPION")!.unlockedAt = "2026-06-02T10:05:00.000Z";
  achievements.find(a => a.id === "LEVEL_5")!.unlockedAt = "2026-06-02T09:30:00.000Z";
  saveAchievements(achievements);

  const recent = getRecentAchievements();
  console.log("Recent achievements (expected order: CONSISTENCY_STARTER, WEEKLY_CHAMPION, FIRST_MISSION):", recent.map(r => r.id));
  if (
    recent.length !== 3 ||
    recent[0].id !== "CONSISTENCY_STARTER" ||
    recent[1].id !== "WEEKLY_CHAMPION" ||
    recent[2].id !== "FIRST_MISSION"
  ) {
    throw new Error("TEST 8 FAILED: Sorting or limit for recent achievements is incorrect.");
  }
  console.log("✅ TEST 8 PASSED: Recent achievements properly sorted and limited.");

  console.log("\n🎉 ALL GAMIFICATION ENGINE TESTS PASSED SUCCESSFULLY! 🎉");
}

runTests();
