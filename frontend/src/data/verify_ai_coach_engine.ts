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
  generateDailyFocus,
  generateCoachMessage,
  generateMotivationMessage,
  generateWeeklyAdvice,
  generateInsights
} from "./aiCoachEngine";

function runTests() {
  console.log("=== STARTING AI COACH ENGINE TESTS ===");

  // Reset storage mock
  mockLocalStorage.clear();

  // Test 1: Empty state behaviors
  console.log("\n--- TEST 1: Empty State Behaviors ---");
  const focusEmpty = generateDailyFocus();
  const adviceEmpty = generateWeeklyAdvice(30);
  const insightsEmpty = generateInsights();

  console.log("Daily Focus (empty):", focusEmpty);
  console.log("Weekly Advice (empty):", adviceEmpty);
  console.log("Insights (empty):", insightsEmpty);

  if (focusEmpty !== null || adviceEmpty !== null || insightsEmpty.length !== 0) {
    throw new Error("TEST 1 FAILED: Empty states should return null or empty list.");
  }
  console.log("✅ TEST 1 PASSED: Empty states behave correctly.");

  // Test 2: Readiness Bands (generateCoachMessage)
  console.log("\n--- TEST 2: Readiness Band Mappings ---");
  const m1 = generateCoachMessage(30);
  const m2 = generateCoachMessage(50);
  const m3 = generateCoachMessage(70);
  const m4 = generateCoachMessage(90);

  console.log("Readiness 30 Message:", m1);
  console.log("Readiness 50 Message:", m2);
  console.log("Readiness 70 Message:", m3);
  console.log("Readiness 90 Message:", m4);

  if (m1.title !== "Let's Build Your Foundation" || m1.priority !== "high") {
    throw new Error("TEST 2 FAILED: Band < 40 mapping is incorrect.");
  }
  if (m2.title !== "You're Making Progress" || m2.priority !== "medium") {
    throw new Error("TEST 2 FAILED: Band 40-59 mapping is incorrect.");
  }
  if (m3.title !== "You're Almost Ready" || m3.priority !== "low") {
    throw new Error("TEST 2 FAILED: Band 60-79 mapping is incorrect.");
  }
  if (m4.title !== "Exam Ready" || m4.priority !== "low") {
    throw new Error("TEST 2 FAILED: Band >= 80 mapping is incorrect.");
  }
  console.log("✅ TEST 2 PASSED: Coach message bands mapped correctly.");

  // Test 3: Motivation System
  console.log("\n--- TEST 3: Motivation Message Check ---");
  const quote = generateMotivationMessage();
  console.log("Random quote generated:", quote);
  if (!quote || typeof quote !== "string" || quote.length === 0) {
    throw new Error("TEST 3 FAILED: Motivation generation did not return a valid quote.");
  }
  console.log("✅ TEST 3 PASSED: Motivation returned correctly.");

  // Test 4: Seed Data & Verify Focus/Advice/Insights
  console.log("\n--- TEST 4: Seeded User Verification ---");
  // Seed User:
  // Math: 35% -> Critical Weak Area
  // Reading: 55% -> Medium Weak Area
  // Science: 90% -> Strong Area
  recordQuizResult("Math Foundations", "Math", 35, 100);
  recordQuizResult("Reading Foundations", "Reading", 55, 100);
  recordQuizResult("Scientific Method", "Science", 90, 100);

  // Daily Focus check
  const focus = generateDailyFocus();
  console.log("Calculated focus:", focus);
  if (!focus || focus.focusTopic !== "Math Foundations" || focus.priority !== "high") {
    throw new Error("TEST 4 FAILED: Expected Math Foundations (high) as daily focus topic.");
  }

  // Weekly Advice check: Math Foundations (35% mastery) should predict +5 expected gain
  const advice = generateWeeklyAdvice(60);
  console.log("Calculated weekly advice:", advice);
  if (!advice || advice.focus !== "Math Foundations" || advice.expectedReadinessGain !== 5 || advice.sessions !== 3) {
    throw new Error("TEST 4 FAILED: Expected +5 gain and 3 sessions for Math Foundations focus.");
  }

  // Insights check
  const insights = generateInsights();
  console.log("Compiled insights:", insights);

  const warnings = insights.filter(i => i.type === "warning");
  const successes = insights.filter(i => i.type === "success");
  const focuses = insights.filter(i => i.type === "focus");

  if (warnings.length !== 1 || !warnings[0].message.includes("Math Foundations")) {
    throw new Error("TEST 4 FAILED: Expected a warning insight for Math Foundations.");
  }
  if (successes.length !== 1 || !successes[0].message.includes("Scientific Method")) {
    throw new Error("TEST 4 FAILED: Expected a success insight for Scientific Method.");
  }
  if (focuses.length !== 1 || !focuses[0].message.includes("Math Foundations") || !focuses[0].message.includes("5%")) {
    throw new Error("TEST 4 FAILED: Expected a focus gain estimate of 5% for Math Foundations.");
  }

  console.log("✅ TEST 4 PASSED: Seeding checks, weekly gains, and custom insights successfully verified.");

  console.log("\n🎉 ALL AI COACH ENGINE TESTS PASSED SUCCESSFULLY! 🎉");
}

runTests();
