import { loadMasteryRecords } from "./masteryEngine";
import { getRetestHistory } from "./diagnosticRetestEngine";
import { getAdjustedRoadmap, generateRoadmapAdjustments } from "./roadmapAdjustmentEngine";
import { getStreakData, getMissedDaysLast30 } from "./streakEngine";

// Types
export interface WorkloadItem {
  id: string;
  topic: string;
  subject: string;
  durationMinutes: number;
  type: 'new_lesson' | 'revision' | 'recovery' | 'practice_exam';
  priority: 'high' | 'medium' | 'low';
  reason: string;
}

export interface DailyStudyPlan {
  mustDo: WorkloadItem[];
  shouldDo: WorkloadItem[];
  bonusTasks: WorkloadItem[];
}

export interface WeeklyPlanItem {
  day: string; // e.g. "Monday", "Tuesday", etc.
  subject: string;
  topic: string;
  durationMinutes: number;
}

export interface CatchUpPlanItem {
  title: string;
  description: string;
  urgency: 'critical' | 'moderate' | 'low';
  recommendedAction: string;
}

export interface ExamCountdownInfo {
  daysRemaining: number;
  examDate: string;
  recommendedDailyMinutes: number;
  currentDailyMinutes: number;
  paceAssessment: 'On Track' | 'Needs Acceleration' | 'Behind';
}

export interface StudyPlan {
  today: DailyStudyPlan;
  tomorrow: DailyStudyPlan;
  weeklyPlan: WeeklyPlanItem[];
  catchUpPlan: CatchUpPlanItem | null;
  examCountdown: ExamCountdownInfo;
  studyLoadScore: number; // 1-100
  studyLoadLabel: 'Light' | 'Moderate' | 'Heavy' | 'Intensive';
  plannerConfidence: number; // 1-100
  burnoutProtected: boolean;
}

const STORAGE_KEY = "aptivon_exam_date";

// Helper to get or set target exam date from onboarding
export function getOrSetExamDate(onboardingTimeline?: string): string {
  if (typeof window !== "undefined" && window.localStorage) {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return saved;
  }

  // Calculate default based on timeline
  const today = new Date();
  let daysToAdd = 45; // default fallback
  if (onboardingTimeline === "30_days") daysToAdd = 30;
  else if (onboardingTimeline === "60_days") daysToAdd = 60;
  else if (onboardingTimeline === "90_days") daysToAdd = 90;

  today.setDate(today.getDate() + daysToAdd);
  const dateStr = today.toISOString().split('T')[0];

  if (typeof window !== "undefined" && window.localStorage) {
    window.localStorage.setItem(STORAGE_KEY, dateStr);
  }
  return dateStr;
}

// Helper to save target exam date
export function saveExamDate(dateStr: string): void {
  if (typeof window !== "undefined" && window.localStorage) {
    window.localStorage.setItem(STORAGE_KEY, dateStr);
  }
}

// Generate the Smart Study Plan
export function getStudyPlan(
  onboardingData: any,
  readinessScore: number,
  passProbability: number,
  roadmapNodes: any[]
): StudyPlan {
  const targetTimeline = onboardingData?.timeline || "flexible";
  const examDate = getOrSetExamDate(targetTimeline);
  
  // 1. Calculate Days Remaining
  const examDateTime = new Date(examDate).getTime();
  const nowTime = new Date().getTime();
  const daysRemaining = Math.max(0, Math.ceil((examDateTime - nowTime) / (1000 * 60 * 60 * 24)));

  // 2. Pace Assessment
  let paceAssessment: 'On Track' | 'Needs Acceleration' | 'Behind' = 'Needs Acceleration';
  if (readinessScore >= 80) {
    paceAssessment = 'On Track';
  } else if (daysRemaining <= 14 && readinessScore < 60) {
    paceAssessment = 'Behind';
  } else if (daysRemaining <= 30 && readinessScore < 70) {
    paceAssessment = 'Behind';
  } else if (readinessScore >= 65) {
    paceAssessment = 'On Track';
  }

  // 3. Recommended vs Current Daily Minutes
  let recommendedDailyMinutes = 30;
  if (daysRemaining <= 14 && paceAssessment === 'Behind') {
    recommendedDailyMinutes = 90;
  } else if (daysRemaining <= 30 && paceAssessment === 'Behind') {
    recommendedDailyMinutes = 75;
  } else if (daysRemaining <= 30) {
    recommendedDailyMinutes = 60;
  } else if (daysRemaining <= 60) {
    recommendedDailyMinutes = 45;
  }

  const currentStudyTimePref = onboardingData?.time || '30_min';
  let currentDailyMinutes = 30;
  if (currentStudyTimePref === '15_min') currentDailyMinutes = 15;
  else if (currentStudyTimePref === '1_hour') currentDailyMinutes = 60;
  else if (currentStudyTimePref === 'flexible') currentDailyMinutes = 30;

  const examCountdown: ExamCountdownInfo = {
    daysRemaining,
    examDate,
    recommendedDailyMinutes,
    currentDailyMinutes,
    paceAssessment
  };

  // 4. Burnout Protection Check
  const streak = getStreakData();
  const isBurnoutShieldAvailable = 
    streak.currentStreak > 14 && 
    streak.weeklyConsistency > 90 && 
    readinessScore > 80;

  // 5. Gather mastery records & adjustments
  const masteryRecords = loadMasteryRecords();
  const activeAdjustments = generateRoadmapAdjustments();
  const recoveryAdjs = activeAdjustments.filter(a => a.action === "insert_recovery");
  const revisionAdjs = activeAdjustments.filter(a => a.action === "increase_revision");

  // 6. Calculate Study Load Score (1-100)
  let proximityBonus = 5;
  if (daysRemaining <= 7) proximityBonus = 30;
  else if (daysRemaining <= 14) proximityBonus = 25;
  else if (daysRemaining <= 30) proximityBonus = 20;
  else if (daysRemaining <= 60) proximityBonus = 10;

  const weakAreasCount = Object.values(masteryRecords).filter(r => r.masteryScore < 40).length;
  const weakAreasBonus = Math.min(30, weakAreasCount * 6);
  const recoveryBonus = Math.min(25, recoveryAdjs.length * 8);
  const readinessBonus = Math.max(0, (100 - readinessScore) * 0.3);
  const passProbBonus = Math.max(0, (100 - passProbability) * 0.25);

  let studyLoadScore = Math.min(100, Math.round(proximityBonus + weakAreasBonus + recoveryBonus + readinessBonus + passProbBonus));
  if (studyLoadScore < 1) studyLoadScore = 1;

  let studyLoadLabel: 'Light' | 'Moderate' | 'Heavy' | 'Intensive' = 'Moderate';
  if (studyLoadScore <= 25) studyLoadLabel = 'Light';
  else if (studyLoadScore <= 50) studyLoadLabel = 'Moderate';
  else if (studyLoadScore <= 75) studyLoadLabel = 'Heavy';
  else studyLoadLabel = 'Intensive';

  // 7. Calculate Planner Confidence Score (1-100)
  const retests = getRetestHistory();
  const masteryCount = Object.keys(masteryRecords).length;
  const attemptsCount = Object.values(masteryRecords).reduce((acc, curr) => acc + (curr.attempts || 0), 0);

  const masteryWeight = Math.min(30, masteryCount * 5);
  const retestsWeight = Math.min(30, retests.length * 15);
  const attemptsWeight = Math.min(40, attemptsCount * 3);

  let plannerConfidence = Math.min(100, Math.round(masteryWeight + retestsWeight + attemptsWeight));
  if (plannerConfidence < 10) plannerConfidence = 10;

  // 8. Build Workloads
  const adjustedRoadmap = getAdjustedRoadmap(roadmapNodes);
  const currentActiveNode = adjustedRoadmap.find(node => node.status === 'current') || adjustedRoadmap[0];

  const poolOfTodayTasks: WorkloadItem[] = [];
  const poolOfTomorrowTasks: WorkloadItem[] = [];

  // Sort recovery adjustments by impactScore descending
  const sortedRecovery = [...recoveryAdjs].sort((a, b) => b.impactScore - a.impactScore);

  let recoveryAddedCount = 0;
  for (const recovery of sortedRecovery) {
    // Add to today
    if (recoveryAddedCount === 0) {
      poolOfTodayTasks.push({
        id: `today_rec_${recovery.topic.replace(/\s+/g, '_').toLowerCase()}`,
        topic: recovery.topic,
        subject: recovery.subject,
        durationMinutes: 15,
        type: 'recovery',
        priority: 'high',
        reason: `Recovery session focusing on weak topic: ${recovery.topic}. (+25 XP)`
      });
    } else {
      poolOfTomorrowTasks.push({
        id: `tomorrow_rec_${recovery.topic.replace(/\s+/g, '_').toLowerCase()}`,
        topic: recovery.topic,
        subject: recovery.subject,
        durationMinutes: 15,
        type: 'recovery',
        priority: 'high',
        reason: `Scheduled recovery session for weak topic: ${recovery.topic}. (+25 XP)`
      });
    }
    recoveryAddedCount++;
  }

  // Handle Burnout Protection: Filter out today's recovery task if shield active
  let burnoutProtected = false;
  if (isBurnoutShieldAvailable && poolOfTodayTasks.some(t => t.type === 'recovery')) {
    const idx = poolOfTodayTasks.findIndex(t => t.type === 'recovery');
    if (idx !== -1) {
      poolOfTodayTasks.splice(idx, 1);
      burnoutProtected = true;
    }
  }

  // Revisions Tasks
  let revisionAdded = 0;
  for (const revision of revisionAdjs) {
    if (revisionAdded === 0) {
      poolOfTodayTasks.push({
        id: `today_rev_${revision.topic.replace(/\s+/g, '_').toLowerCase()}`,
        topic: revision.topic,
        subject: revision.subject,
        durationMinutes: 15,
        type: 'revision',
        priority: 'medium',
        reason: `Strengthen core concepts of ${revision.topic} with revision. (+10 XP)`
      });
    } else if (revisionAdded === 1) {
      poolOfTomorrowTasks.push({
        id: `tomorrow_rev_${revision.topic.replace(/\s+/g, '_').toLowerCase()}`,
        topic: revision.topic,
        subject: revision.subject,
        durationMinutes: 15,
        type: 'revision',
        priority: 'medium',
        reason: `Schedule revision block for ${revision.topic}. (+10 XP)`
      });
    }
    revisionAdded++;
  }

  // New Lesson Task
  if (currentActiveNode && !currentActiveNode.isRecovery) {
    poolOfTodayTasks.push({
      id: `today_lesson_${currentActiveNode.topic.replace(/\s+/g, '_').toLowerCase()}`,
      topic: currentActiveNode.topic,
      subject: currentActiveNode.subject,
      durationMinutes: currentActiveNode.estimated_minutes || 20,
      type: 'new_lesson',
      priority: 'medium',
      reason: `Next milestone lesson: ${currentActiveNode.topic}. (+20 XP)`
    });
  } else {
    // If current active node is a recovery node, fetch the next original locked node for a new lesson
    const nextOriginal = roadmapNodes.find(n => n.status !== 'completed' && !n.isRecovery);
    if (nextOriginal) {
      poolOfTodayTasks.push({
        id: `today_lesson_${nextOriginal.topic.replace(/\s+/g, '_').toLowerCase()}`,
        topic: nextOriginal.topic,
        subject: nextOriginal.subject,
        durationMinutes: nextOriginal.estimated_minutes || 20,
        type: 'new_lesson',
        priority: 'medium',
        reason: `Next milestone lesson: ${nextOriginal.topic}. (+20 XP)`
      });
    }
  }

  // Also add a lesson to tomorrow's tasks
  const remainingOriginalNodes = roadmapNodes.filter(n => n.status !== 'completed' && n.topic !== currentActiveNode?.topic);
  if (remainingOriginalNodes.length > 0) {
    const nextTomorrowNode = remainingOriginalNodes[0];
    poolOfTomorrowTasks.push({
      id: `tomorrow_lesson_${nextTomorrowNode.topic.replace(/\s+/g, '_').toLowerCase()}`,
      topic: nextTomorrowNode.topic,
      subject: nextTomorrowNode.subject,
      durationMinutes: nextTomorrowNode.estimated_minutes || 20,
      type: 'new_lesson',
      priority: 'medium',
      reason: `Prepare for tomorrow's checkpoint: ${nextTomorrowNode.topic}. (+20 XP)`
    });
  }

  // Mock Practice Exam Task
  if (readinessScore >= 70 && daysRemaining <= 30) {
    poolOfTodayTasks.push({
      id: `today_exam_simulation`,
      topic: `${currentActiveNode?.subject || 'Math'} Practice Exam`,
      subject: currentActiveNode?.subject || 'Math',
      durationMinutes: 45,
      type: 'practice_exam',
      priority: 'high',
      reason: `Practice mock exam simulation. High readiness and close test date! (+150 XP)`
    });
  } else {
    // Add practice exam to bonus pool
    poolOfTomorrowTasks.push({
      id: `tomorrow_exam_bonus`,
      topic: `GED Mini Mock Exam`,
      subject: onboardingData?.subject || 'Math',
      durationMinutes: 30,
      type: 'practice_exam',
      priority: 'low',
      reason: `Bonus: Test your skills under real pressure. (+100 XP)`
    });
  }

  // Helper to split pools into mustDo, shouldDo, bonus
  const categorizeTasks = (tasks: WorkloadItem[]): DailyStudyPlan => {
    const mustDo: WorkloadItem[] = [];
    const shouldDo: WorkloadItem[] = [];
    const bonusTasks: WorkloadItem[] = [];

    for (const t of tasks) {
      if (t.priority === 'high') {
        mustDo.push(t);
      } else if (t.priority === 'medium') {
        shouldDo.push(t);
      } else {
        bonusTasks.push(t);
      }
    }

    // Ensure we don't have empty categories if possible, or keep it authentic
    // If mustDo is empty but we have shouldDo, push one medium task to mustDo
    if (mustDo.length === 0 && shouldDo.length > 0) {
      mustDo.push(shouldDo.shift()!);
    }

    // Put remaining or excess tasks to bonus if list is too long
    while (shouldDo.length > 2) {
      bonusTasks.push(shouldDo.pop()!);
    }

    return { mustDo, shouldDo, bonusTasks };
  };

  const today = categorizeTasks(poolOfTodayTasks);
  const tomorrow = categorizeTasks(poolOfTomorrowTasks);

  // 9. Generate 7-day Weekly Schedule
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const primarySubject = onboardingData?.subject || 'Math';
  const subjectsCycle = ['Math', 'Reading', 'Science', 'Social Studies'];

  // Rotate subjects logically
  const startIdx = subjectsCycle.findIndex(s => s.toLowerCase() === primarySubject.toLowerCase());
  const normalizedStart = startIdx === -1 ? 0 : startIdx;

  const weeklyPlan: WeeklyPlanItem[] = daysOfWeek.map((day, idx) => {
    const cycleSubj = subjectsCycle[(normalizedStart + idx) % subjectsCycle.length];
    
    // Pick first incomplete node matching subject, or default
    const matchingNode = roadmapNodes.find(
      node => node.subject.toLowerCase() === cycleSubj.toLowerCase() && node.status !== 'completed'
    );
    
    return {
      day,
      subject: cycleSubj,
      topic: matchingNode ? matchingNode.topic : `${cycleSubj} Core Concepts`,
      durationMinutes: 30
    };
  });

  // 10. Generate Catch-Up Plan if user missed days or streak is 0
  let catchUpPlan: CatchUpPlanItem | null = null;
  const missedStats = getMissedDaysLast30();
  
  if (streak.currentStreak === 0 || missedStats.missed > 5) {
    const urgency = missedStats.missed > 10 ? 'critical' : 'moderate';
    catchUpPlan = {
      title: urgency === 'critical' ? '🚨 CRITICAL: Study Plan Behind' : '⚠️ Moderate Catch-Up Needed',
      description: `You have missed ${missedStats.missed} days of study in the past 30 days. Let's get your streak back on track.`,
      urgency,
      recommendedAction: urgency === 'critical' 
        ? 'Complete Today\'s study workload and dedicate just 15 minutes to clear your recovery tasks.' 
        : 'Do a quick 10-minute revision session to rebuild study habits.'
    };
  }

  return {
    today,
    tomorrow,
    weeklyPlan,
    catchUpPlan,
    examCountdown,
    studyLoadScore,
    studyLoadLabel,
    plannerConfidence,
    burnoutProtected
  };
}
