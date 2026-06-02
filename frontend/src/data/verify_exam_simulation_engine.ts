// Mock localStorage if in Node environment (MUST run before other imports)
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

import {
  startSimulation,
  submitSimulation,
  calculateSimulationScore,
  generateExamForecast,
  getSimulationHistory,
  getBestSimulation,
  getAverageSimulation,
  generateSimulationAnalytics,
  GED_QUESTION_BANK
} from "./examSimulationEngine";
import { saveMasteryRecords } from "./masteryEngine";
import { resetGamificationData, getAchievements, getXPData } from "./gamificationEngine";

console.log("=== STARTING EXAM SIMULATION ENGINE TESTS ===");

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

try {
  // Clear state
  if (typeof window !== "undefined" && window.localStorage) {
    window.localStorage.clear();
  }
  resetGamificationData();
  saveMasteryRecords({});

  console.log("\n--- TEST 1: Question Bank Sizes ---");
  console.log("Math questions in bank:", GED_QUESTION_BANK.math.length);
  console.log("Reading questions in bank:", GED_QUESTION_BANK.reading.length);
  console.log("Science questions in bank:", GED_QUESTION_BANK.science.length);
  console.log("Social questions in bank:", GED_QUESTION_BANK.social.length);

  assert(GED_QUESTION_BANK.math.length >= 50, "Should have 50+ math questions");
  assert(GED_QUESTION_BANK.reading.length >= 40, "Should have 40+ reading questions");
  assert(GED_QUESTION_BANK.science.length >= 30, "Should have 30+ science questions");
  assert(GED_QUESTION_BANK.social.length >= 30, "Should have 30+ social questions");
  console.log("✅ TEST 1 PASSED");

  console.log("\n--- TEST 2: Start Simulation ---");
  const { simulation, questions } = startSimulation("medium");
  console.log("Simulation ID:", simulation.id);
  console.log("Difficulty:", simulation.difficulty);
  console.log("Total sampled questions:", questions.length);
  console.log("Baseline predicted score:", simulation.predictedScoreAtStart);

  assert(questions.length === 40, "Simulation must sample exactly 40 questions");
  assert(simulation.difficulty === "medium", "Should support difficulty level");
  assert(simulation.completedAt === null, "New simulation should not be completed");
  assert(simulation.score === 0, "Initial score should be 0");
  
  // Verify distribution
  const counts = { math: 0, reading: 0, science: 0, social: 0 };
  questions.forEach(q => {
    if (q.id.startsWith("math_")) counts.math++;
    else if (q.id.startsWith("read_")) counts.reading++;
    else if (q.id.startsWith("sci_")) counts.science++;
    else if (q.id.startsWith("soc_")) counts.social++;
  });
  console.log("Question distribution:", counts);
  assert(counts.math === 15, "Should have 15 Math questions");
  assert(counts.reading === 10, "Should have 10 Reading questions");
  assert(counts.science === 8, "Should have 8 Science questions");
  assert(counts.social === 7, "Should have 7 Social questions");
  console.log("✅ TEST 2 PASSED");

  console.log("\n--- TEST 3: Scoring Math & Pass/Fail Rules ---");
  const scoreFail = calculateSimulationScore(17, 40); // 17/40 = 42.5% -> 43% -> score 143
  const scorePass = calculateSimulationScore(18, 40); // 18/40 = 45% -> score 145
  const scoreHigh = calculateSimulationScore(30, 40); // 30/40 = 75% -> score 175
  const scorePerfect = calculateSimulationScore(40, 40); // 100% -> score 200

  console.log("17/40 Score (Expected 143):", scoreFail);
  console.log("18/40 Score (Expected 145):", scorePass);
  console.log("30/40 Score (Expected 175):", scoreHigh);
  console.log("40/40 Score (Expected 200):", scorePerfect);

  assert(scoreFail === 143, "17/40 must be 143");
  assert(scorePass === 145, "18/40 must be 145");
  assert(scoreHigh === 175, "30/40 must be 175");
  assert(scorePerfect === 200, "40/40 must be 200");
  console.log("✅ TEST 3 PASSED");

  console.log("\n--- TEST 4: Submit Simulation & Analytics (Fail case) ---");
  // Submit with 10 correct answers
  const failAnswers: Record<string, string> = {};
  // Let's answer 10 questions correctly
  for (let i = 0; i < 10; i++) {
    failAnswers[questions[i].id] = questions[i].correctAnswer;
  }
  // Others incorrect
  for (let i = 10; i < 40; i++) {
    failAnswers[questions[i].id] = "WRONG_ANSWER";
  }

  const { simulation: failResult, xpEarned: failXp } = submitSimulation(
    simulation.id,
    failAnswers,
    questions,
    3000 // 50 minutes
  );

  console.log("Submitted Score (Expected 125):", failResult.score);
  console.log("Passed (Expected false):", failResult.passed);
  console.log("Subject breakdowns:", failResult.subjectBreakdown);
  console.log("Duration (Minutes):", failResult.durationMinutes);
  console.log("Prediction Accuracy %:", failResult.accuracyPercentage);
  console.log("XP Earned:", failXp);

  assert(failResult.score === 125, "10/40 must be 125");
  assert(failResult.passed === false, "125 is below 145 passing mark");
  assert(failResult.durationMinutes === 50, "3000 seconds = 50 minutes");
  assert(failXp === 0, "No XP for failed simulation");

  const analyticsFail = generateSimulationAnalytics(failResult);
  console.log("Analytics Weakest:", analyticsFail.weakestSubject);
  console.log("Analytics Time Efficiency:", analyticsFail.timeEfficiency);
  assert(analyticsFail.passStatus === "FAIL", "Analytics status should match");
  console.log("✅ TEST 4 PASSED");

  console.log("\n--- TEST 5: Submit Simulation (Pass / High case & XP rewards) ---");
  // Start another simulation
  const { simulation: sim2, questions: questions2 } = startSimulation("easy");
  // Make 32 correct answers (80% -> 180 score)
  const passAnswers: Record<string, string> = {};
  for (let i = 0; i < 32; i++) {
    passAnswers[questions2[i].id] = questions2[i].correctAnswer;
  }

  const { simulation: passResult, xpEarned: passXp } = submitSimulation(
    sim2.id,
    passAnswers,
    questions2,
    5400 // 90 minutes
  );

  console.log("Submitted Score (Expected 180):", passResult.score);
  console.log("Passed (Expected true):", passResult.passed);
  console.log("XP Earned (Expected 50 + 75 = 125):", passXp);
  console.log("XP Data Level:", getXPData());

  assert(passResult.score === 180, "32/40 must be 180");
  assert(passResult.passed === true, "180 is above 145 passing mark");
  assert(passXp === 125, "Passed and Score > 170 should award 50+75 = 125 XP");
  
  const analyticsPass = generateSimulationAnalytics(passResult);
  console.log("Analytics Best Subject:", analyticsPass.bestSubject);
  console.log("Analytics Time Efficiency (Expected Rushed for 90m):", analyticsPass.timeEfficiency);
  assert(analyticsPass.passStatus === "PASS", "Analytics status should match");
  console.log("✅ TEST 5 PASSED");

  console.log("\n--- TEST 6: Forecast Engine ---");
  const forecast = generateExamForecast();
  console.log("Forecast predicted score:", forecast.predictedScore);
  console.log("Forecast confidence:", forecast.confidence);
  console.log("Forecast pass probability:", forecast.passProbability);

  assert(forecast.predictedScore >= 100 && forecast.predictedScore <= 200, "Predicted score must be in GED range 100-200");
  assert(forecast.confidence >= 0 && forecast.confidence <= 100, "Confidence must be a percentage");
  assert(forecast.passProbability >= 0 && forecast.passProbability <= 100, "Pass probability must be a percentage");
  console.log("✅ TEST 6 PASSED");

  console.log("\n--- TEST 7: History Logging (Average & Best) ---");
  const history = getSimulationHistory();
  const best = getBestSimulation();
  const average = getAverageSimulation();

  console.log("Total completed in history:", history.length);
  console.log("Best Score (Expected 180):", best?.score);
  console.log("Average Score (Expected (125+180)/2 = 153):", average);

  assert(history.length === 2, "Should have 2 simulations logged in history");
  assert(best?.score === 180, "Best score should be 180");
  assert(average === 153, "Average score should be 153");
  console.log("✅ TEST 7 PASSED");

  console.log("\n--- TEST 8: Achievement SIMULATION_MASTER (Pass 5 simulations) ---");
  let achievements = getAchievements();
  let simMasterAch = achievements.find(a => a.id === "SIMULATION_MASTER");
  console.log("Is SIMULATION_MASTER unlocked before 5 passes? (Expected false):", simMasterAch?.unlocked);
  assert(simMasterAch?.unlocked === false, "Should not unlock with 2 simulations");

  // Create and submit 4 more passing simulations to reach 5 passes
  for (let i = 0; i < 4; i++) {
    const { simulation: testSim, questions: testQ } = startSimulation();
    const correctAns: Record<string, string> = {};
    // Answer all correct to pass
    testQ.forEach(q => {
      correctAns[q.id] = q.correctAnswer;
    });
    submitSimulation(testSim.id, correctAns, testQ, 1800);
  }

  achievements = getAchievements();
  simMasterAch = achievements.find(a => a.id === "SIMULATION_MASTER");
  
  // Debug logs
  const rawSims = window.localStorage.getItem("aptivon_exam_simulations") || "[]";
  const parsedSims = JSON.parse(rawSims);
  console.log("DEBUG - Simulations count in localStorage:", parsedSims.length);
  console.log("DEBUG - Passing simulations:", parsedSims.filter((s: any) => s.passed && s.completedAt).length);
  console.log("DEBUG - Scores:", parsedSims.map((s: any) => ({ id: s.id, score: s.score, passed: s.passed })));
  console.log("DEBUG - Achievements array:", achievements.map(a => ({ id: a.id, unlocked: a.unlocked })));

  console.log("Is SIMULATION_MASTER unlocked after 5 passes? (Expected true):", simMasterAch?.unlocked);
  assert(simMasterAch?.unlocked === true, "Should unlock after 5 passing simulations");
  console.log("✅ TEST 8 PASSED");

  console.log("\n🎉 ALL EXAM SIMULATION ENGINE TESTS PASSED SUCCESSFULLY! 🎉");

} catch (e: any) {
  console.error("\n❌ A TEST FAILING ENCOUNTERED:");
  console.error(e.message);
  process.exit(1);
}
