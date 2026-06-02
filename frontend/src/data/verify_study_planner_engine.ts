import { getStudyPlan, saveExamDate } from "./studyPlannerEngine";
import { saveMasteryRecords } from "./masteryEngine";
import { resetRetestState, recordRetestResult } from "./diagnosticRetestEngine";
import { saveSessions, saveStreakData } from "./streakEngine";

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

console.log("=== STARTING SMART STUDY PLANNER ENGINE TESTS ===");

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

try {
  // Clear states
  saveMasteryRecords({});
  resetRetestState();
  saveSessions([]);
  saveStreakData({
    currentStreak: 0,
    longestStreak: 0,
    totalStudyDays: 0,
    lastStudyDate: null,
    weeklyConsistency: 0,
    studyDaysThisMonth: 0
  });

  const onboardingData = {
    timeline: "30_days",
    time: "30_min",
    subject: "Math"
  };

  const roadmapNodes = [
    { position: 1, topic: "Math Foundations", subject: "Math", status: "completed", estimated_minutes: 20 },
    { position: 2, topic: "Fractions Basics", subject: "Math", status: "current", estimated_minutes: 15 },
    { position: 3, topic: "Decimals Basics", subject: "Math", status: "locked", estimated_minutes: 20 },
    { position: 4, topic: "Percentages", subject: "Math", status: "locked", estimated_minutes: 20 },
    { position: 5, topic: "Scientific Method", subject: "Science", status: "locked", estimated_minutes: 30 }
  ];

  console.log("\n--- TEST 1: Default Empty State & Plan Generation ---");
  let plan = getStudyPlan(onboardingData, 40, 30, roadmapNodes);
  
  console.log("Exam days remaining:", plan.examCountdown.daysRemaining);
  console.log("Pace Assessment:", plan.examCountdown.paceAssessment);
  console.log("Study Load Score:", plan.studyLoadScore);
  console.log("Study Load Label:", plan.studyLoadLabel);
  console.log("Planner Confidence:", plan.plannerConfidence);
  console.log("Burnout Protected:", plan.burnoutProtected);

  assert(plan.examCountdown.daysRemaining > 0, "Days remaining should be positive");
  assert(plan.studyLoadLabel === "Heavy" || plan.studyLoadLabel === "Moderate" || plan.studyLoadLabel === "Intensive", "Should classify study load correctly");
  assert(plan.plannerConfidence === 10, "Default planner confidence should be 10 (minimum fallback)");
  assert(plan.burnoutProtected === false, "Burnout protection should not trigger initially");
  assert(plan.today.mustDo.length > 0, "Should generate must-do items");
  console.log("✅ TEST 1 PASSED");

  console.log("\n--- TEST 2: Study Load Score & High Urgency Simulation ---");
  // Set exam date to 5 days from now
  const nearExamDate = new Date();
  nearExamDate.setDate(nearExamDate.getDate() + 5);
  saveExamDate(nearExamDate.toISOString().split('T')[0]);

  // Seed weak mastery records (which triggers recovery sessions and increases load score)
  const masteryRecords = {
    "fractions basics": { topic: "Fractions Basics", subject: "Math", attempts: 3, correctAnswers: 2, totalQuestions: 10, accuracy: 20, masteryScore: 20 },
    "decimals basics": { topic: "Decimals Basics", subject: "Math", attempts: 2, correctAnswers: 3, totalQuestions: 10, accuracy: 35, masteryScore: 35 }
  };
  saveMasteryRecords(masteryRecords);

  plan = getStudyPlan(onboardingData, 45, 30, roadmapNodes);
  console.log("Near Exam Days remaining:", plan.examCountdown.daysRemaining);
  console.log("Pace Assessment near exam (expected Behind):", plan.examCountdown.paceAssessment);
  console.log("Near Exam Load Score (expected high):", plan.studyLoadScore);
  console.log("Near Exam Load Label (expected Intensive):", plan.studyLoadLabel);

  assert(plan.examCountdown.paceAssessment === "Behind", "Pace assessment near exam should be Behind");
  assert(plan.studyLoadLabel === "Intensive", "Near exam workload label should be Intensive");
  assert(plan.studyLoadScore >= 75, "Study Load Score should be high (>= 75)");
  console.log("✅ TEST 2 PASSED");

  console.log("\n--- TEST 3: Planner Confidence Metrics Growth ---");
  // Add some retests and multiple quiz attempts to boost confidence
  recordRetestResult([{ topic: "Fractions Basics", isCorrect: true }]);
  recordRetestResult([{ topic: "Decimals Basics", isCorrect: false }]);

  plan = getStudyPlan(onboardingData, 45, 30, roadmapNodes);
  console.log("Planner Confidence after activity (expected higher than 10):", plan.plannerConfidence);
  assert(plan.plannerConfidence > 10, "Confidence should grow with data logged");
  console.log("✅ TEST 3 PASSED");

  console.log("\n--- TEST 4: Burnout Protection Shield ---");
  // Seed consecutive sessions to make computed current streak >= 15 and consistency >= 95
  const burnoutSessions = [];
  for (let i = 0; i < 16; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    burnoutSessions.push({
      date: d.toISOString().split('T')[0],
      type: "mission" as const
    });
  }
  saveSessions(burnoutSessions);
  saveStreakData({
    currentStreak: 16,
    longestStreak: 20,
    totalStudyDays: 20,
    lastStudyDate: new Date().toISOString().split('T')[0],
    weeklyConsistency: 100,
    studyDaysThisMonth: 10
  });

  plan = getStudyPlan(onboardingData, 85, 90, roadmapNodes);
  console.log("Burnout Protected (expected true):", plan.burnoutProtected);
  assert(plan.burnoutProtected === true, "Burnout protection shield should trigger for consistent high-readiness users");
  console.log("✅ TEST 4 PASSED");

  console.log("\n--- TEST 5: Catch-Up Alert Trigger ---");
  // Reset streak to 0 and mock high missed days
  saveStreakData({
    currentStreak: 0,
    longestStreak: 20,
    totalStudyDays: 20,
    lastStudyDate: null,
    weeklyConsistency: 0,
    studyDaysThisMonth: 0
  });

  // Mock sessions to cause missed days in last 30 days
  const mockSessions = [
    { date: new Date().toISOString().split('T')[0], type: "mission" as const }
  ];
  saveSessions(mockSessions);

  plan = getStudyPlan(onboardingData, 50, 45, roadmapNodes);
  console.log("Catch-Up Plan urgency (expected critical or moderate):", plan.catchUpPlan?.urgency);
  console.log("Catch-Up Recommended Action:", plan.catchUpPlan?.recommendedAction);
  assert(plan.catchUpPlan !== null, "Catch-Up plan should generate when streak is broken and study consistency is low");
  assert(plan.catchUpPlan?.urgency === "critical" || plan.catchUpPlan?.urgency === "moderate", "Catch-up urgency should be moderate or critical");
  console.log("✅ TEST 5 PASSED");

  console.log("\n🎉 ALL SMART STUDY PLANNER ENGINE TESTS PASSED SUCCESSFULLY! 🎉");

} catch (e: any) {
  console.error("\n❌ A TEST FAILING ENCOUNTERED:");
  console.error(e.message);
  process.exit(1);
}
