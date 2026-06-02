import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Target, 
  ArrowRight,
  Flame,
  Zap,
  CheckCircle2,
  BookOpen,
  Calculator,
  Microscope,
  Globe,
  TrendingUp,
  Layout,
  Award,
  Play,
  Clock,
  Sparkles,
  ChevronRight,
  Lock,
  LogOut,
  Bell,
  Menu,
  Send,
  MessageSquare,
  X,
  Loader2,
  HelpCircle,
  Activity,
  AlertTriangle,
  AlertCircle,
  Calendar,
  GraduationCap
} from 'lucide-react';
import { getTodaysMission, getRoadmapProgress } from '../data/dashboardEngine';
import { completeAndAdvanceMission } from '../data/missionEngine';
import {
  startSimulation,
  submitSimulation,
  generateExamForecast,
  getSimulationHistory,
  getBestSimulation,
  getAverageSimulation,
  generateSimulationAnalytics,
  ExamSimulation,
  ExamForecast
} from '../data/examSimulationEngine';
import { LESSONS, DEFAULT_LESSON } from '../data/lessons';
import { getQuestionsByTopic, checkAnswer as evaluateQuizAnswer, calculateQuizResult } from '../data/quizEngine';
import { recordQuizResult, getSubjectMastery, getOverallMastery, getTopicMastery, loadMasteryRecords } from '../data/masteryEngine';
import { getWeakAreas, getStrongAreas, getImprovementPriority } from '../data/weakAreaEngine';
import { generateRecommendations, getRecoveryPlan } from '../data/adaptiveEngine';
import { calculateReadiness, getReadinessBreakdown } from '../data/readinessEngine';
import {
  generateDailyFocus,
  generateCoachMessage,
  generateMotivationMessage,
  generateWeeklyAdvice,
  generateInsights
} from '../data/aiCoachEngine';
import {
  getRevisionQueue,
  getTodaysRevisionQueue,
  getOverdueRevisionQueue,
  getRevisionStats,
  completeRevision,
  scheduleRevision,
  saveRevisionItem,
  getTodayString
} from '../data/revisionEngine';
import {
  getStreakData,
  getConsistencyLevel,
  getNextMilestone,
  getMissedDaysLast30,
  recordStudyActivity,
  addDays,
  loadSessions
} from '../data/streakEngine';
import {
  getXPData,
  getLevelInfo,
  getRecentAchievements,
  incrementStat,
  addXP,
  checkAchievements,
  getAchievements,
  getAchievementCompletion,
  LevelInfo,
  Achievement
} from '../data/gamificationEngine';
import {
  generatePassPrediction,
  getPredictionBreakdown,
  PassPrediction
} from '../data/passPredictionEngine';
import {
  getDiagnosticRetestStatus,
  generateRetestQuestions,
  recordRetestResult,
  getRetestHistory
} from '../data/diagnosticRetestEngine';
import {
  getAdjustedRoadmap,
  getAdjustmentStats,
  generateRoadmapAdjustments
} from '../data/roadmapAdjustmentEngine';
import {
  getStudyPlan,
  saveExamDate,
  getOrSetExamDate
} from '../data/studyPlannerEngine';


interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  topic?: string;
}

export const Dashboard = ({ onboardingData, token, user, onLogout }: { onboardingData?: any, token?: string | null, user?: any, onLogout: () => void }) => {
  // State for dynamic onboarding/profile choices
  const [currentData, setCurrentData] = useState<any>(() => {
    return onboardingData || {
      level: 'intermediate',
      timeline: '2_months',
      subjects: ['math'],
      time: '30_min',
      struggle: 'dont_know_start',
      improvements: []
    };
  });

  const [displayName, setDisplayName] = useState<string>(() => {
    if (user?.name) return user.name;
    if (user?.email) return user.email.split('@')[0];
    return '';
  });

  useEffect(() => {
    if (!token) return;
    const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api';
    fetch(`${apiUrl}/users/me`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(res => res.json())
    .then(data => {
      if (data.profile) {
        const profile = data.profile;
        let planObj: any = {};
        if (profile.plan) {
          try {
            planObj = typeof profile.plan === 'string' ? JSON.parse(profile.plan) : profile.plan;
          } catch (e) {
            console.warn("Failed to parse profile plan:", e);
          }
        }
        
        setCurrentData({
          level: planObj.level || profile.level || 'intermediate',
          timeline: planObj.timeline || profile.timeline || '2_months',
          subjects: profile.subjects || planObj.subjects || ['math'],
          time: planObj.time || profile.time || '30_min',
          struggle: planObj.struggle || profile.struggle || 'dont_know_start',
          improvements: profile.improvements || planObj.improvements || [],
          firstName: planObj.firstName || profile.firstName || ''
        });

        if (profile.name) {
          setDisplayName(profile.name);
        }
      }
    })
    .catch(err => {
      console.error("Failed to load user profile:", err);
    });
  }, [token]);

  // Destructuring onboarding choices
  const { 
    level = 'intermediate', 
    timeline = '2_months', 
    subjects = ['math'], 
    time = '30_min', 
    struggle = 'dont_know_start',
    improvements = [] 
  } = currentData;
  
  const subjectsArray = Array.isArray(subjects) ? subjects : ['math'];
  const primarySubject = subjectsArray[0] || 'math';
  
  const subjectMap: Record<string, { label: string, color: string, icon: any, accent: string }> = {
    math: { label: 'Math', color: 'text-brand-orange', icon: Calculator, accent: 'bg-brand-peach border-brand-orange/10' },
    reading: { label: 'Reading', color: 'text-green-500', icon: BookOpen, accent: 'bg-green-50 border-green-500/10' },
    science: { label: 'Science', color: 'text-blue-500', icon: Microscope, accent: 'bg-blue-50 border-blue-500/10' },
    social: { label: 'Social Studies', color: 'text-purple-500', icon: Globe, accent: 'bg-purple-50 border-purple-500/10' },
  };
  const pSubj = subjectMap[primarySubject] || subjectMap.math;

  // State
  const [todaysMission, setTodaysMission] = useState<any | null>(null);
  const [roadmapProgress, setRoadmapProgress] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeLesson, setActiveLesson] = useState<any | null>(null);
  const [completionSuccess, setCompletionSuccess] = useState(false);
  const [completing, setCompleting] = useState(false);

  // Revision Scheduler States
  const [revisions, setRevisions] = useState<any[]>([]);
  const [overdueRevisions, setOverdueRevisions] = useState<any[]>([]);
  const [todaysRevisions, setTodaysRevisions] = useState<any[]>([]);
  const [revisionStats, setRevisionStats] = useState({ dueToday: 0, totalScheduled: 0, highPriority: 0 });

  const loadRevisions = () => {
    try {
      const storedQueue = localStorage.getItem("aptivon_revision_queue");
      const queueParsed = storedQueue ? JSON.parse(storedQueue) : [];
      if (queueParsed.length === 0) {
        const storedMastery = localStorage.getItem("aptivon_mastery_records");
        if (storedMastery) {
          const masteryRecords = JSON.parse(storedMastery);
          Object.values(masteryRecords).forEach((record: any) => {
            const item = scheduleRevision(record.topic, record.subject, record.masteryScore);
            saveRevisionItem(item);
          });
        }
      }
    } catch (e) {
      console.warn("Failed to auto-populate revision queue:", e);
    }

    setRevisions(getRevisionQueue());
    setOverdueRevisions(getOverdueRevisionQueue());
    setTodaysRevisions(getTodaysRevisionQueue());
    setRevisionStats(getRevisionStats());
  };

  // Streak States
  const [streakInfo, setStreakInfo] = useState<any>(null);

  const loadStreakInfo = () => {
    setStreakInfo(getStreakData());
  };

  // Practice & Quiz State
  const [quizActive, setQuizActive] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [quizCurrentIndex, setQuizCurrentIndex] = useState(0);
  const [practiceSelectedOption, setPracticeSelectedOption] = useState<string | null>(null);
  const [practiceAnswered, setPracticeAnswered] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<any[]>([]);
  const [quizResult, setQuizResult] = useState<any | null>(null);

  const [activeTab, setActiveTab] = useState<'dashboard' | 'roadmap' | 'practice' | 'mastery' | 'planner' | 'simulator'>('dashboard');
  
  // Simulation States
  const [simActive, setSimActive] = useState(false);
  const [simQuestions, setSimQuestions] = useState<any[]>([]);
  const [simCurrentIndex, setSimCurrentIndex] = useState(0);
  const [simAnswers, setSimAnswers] = useState<Record<string, string>>({});
  const [simTimeRemaining, setSimTimeRemaining] = useState(90 * 60);
  const [simInstance, setSimInstance] = useState<ExamSimulation | null>(null);
  const [simFinished, setSimFinished] = useState(false);
  const [simReport, setSimReport] = useState<ExamSimulation | null>(null);
  const [simHistory, setSimHistory] = useState<ExamSimulation[]>(() => getSimulationHistory());
  const [simDifficulty, setSimDifficulty] = useState<"easy" | "medium" | "hard">("medium");

  const simAnswersRef = useRef(simAnswers);
  const simQuestionsRef = useRef(simQuestions);
  const simInstanceRef = useRef(simInstance);
  const simTimeRemainingRef = useRef(simTimeRemaining);

  useEffect(() => {
    simAnswersRef.current = simAnswers;
  }, [simAnswers]);

  useEffect(() => {
    simQuestionsRef.current = simQuestions;
  }, [simQuestions]);

  useEffect(() => {
    simInstanceRef.current = simInstance;
  }, [simInstance]);

  useEffect(() => {
    simTimeRemainingRef.current = simTimeRemaining;
  }, [simTimeRemaining]);

  // Timer useEffect with auto-submit
  useEffect(() => {
    let timer: any = null;
    if (simActive && simTimeRemaining > 0 && !simFinished) {
      timer = setInterval(() => {
        setSimTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setTimeout(() => {
              handleAutoSubmit();
            }, 0);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [simActive, simFinished]);

  const handleAutoSubmit = () => {
    const currentInstance = simInstanceRef.current;
    if (!currentInstance) return;
    const elapsedSeconds = 90 * 60 - simTimeRemainingRef.current;
    
    const { simulation: updatedSim, xpEarned, unlockedAchievements } = submitSimulation(
      currentInstance.id,
      simAnswersRef.current,
      simQuestionsRef.current,
      elapsedSeconds
    );
    
    setSimHistory(getSimulationHistory());
    setSimReport(updatedSim);
    setSimFinished(true);
    setSimActive(false);

    setLevelInfoState(getLevelInfo());
    setRecentAchievements(getRecentAchievements());

    if (unlockedAchievements.length > 0) {
      unlockedAchievements.forEach(title => {
        showToast("Achievement Unlocked!", title, "achievement");
      });
    }
  };

  const handleStartSimulation = (diff: "easy" | "medium" | "hard") => {
    const { simulation: newSim, questions: newQ } = startSimulation(diff);
    setSimInstance(newSim);
    setSimQuestions(newQ);
    setSimAnswers({});
    setSimCurrentIndex(0);
    setSimTimeRemaining(90 * 60);
    setSimActive(true);
    setSimFinished(false);
    setSimReport(null);
  };

  const handleManualSubmit = () => {
    if (!simInstance) return;
    const elapsedSeconds = 90 * 60 - simTimeRemaining;
    const { simulation: updatedSim, xpEarned, unlockedAchievements } = submitSimulation(
      simInstance.id,
      simAnswers,
      simQuestions,
      elapsedSeconds
    );
    
    setSimHistory(getSimulationHistory());
    setSimReport(updatedSim);
    setSimFinished(true);
    setSimActive(false);

    setLevelInfoState(getLevelInfo());
    setRecentAchievements(getRecentAchievements());

    if (unlockedAchievements.length > 0) {
      unlockedAchievements.forEach(title => {
        showToast("Achievement Unlocked!", title, "achievement");
      });
    }
  };
  const [targetExamDate, setTargetExamDate] = useState<string>(() => getOrSetExamDate(onboardingData?.timeline));
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});
  const [missions, setMissions] = useState<any[]>([]);
  const [totalXp, setTotalXp] = useState(0);
  const [levelInfo, setLevelInfoState] = useState<LevelInfo>(() => getLevelInfo());
  const [recentAchievements, setRecentAchievements] = useState<Achievement[]>(() => getRecentAchievements());
  const [toasts, setToasts] = useState<Array<{ id: string; title: string; message: string; type: 'achievement' | 'levelup' }>>([]);

  const showToast = (title: string, message: string, type: 'achievement' | 'levelup') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  };

  const refreshGamificationState = () => {
    const info = getLevelInfo();
    setLevelInfoState(info);
    setRecentAchievements(getRecentAchievements());
    setTotalXp(info.currentXP);
  };

  const processGamificationEvent = (eventType: 'mission' | 'quiz' | 'revision', scorePercent?: number) => {
    let xpAmount = 0;
    
    if (eventType === 'mission') {
      incrementStat('missionsCompleted');
      xpAmount = 20;
    } else if (eventType === 'quiz') {
      if (scorePercent !== undefined && scorePercent >= 70) {
        incrementStat('quizzesPassed');
        xpAmount = 15;
      }
    } else if (eventType === 'revision') {
      incrementStat('revisionsCompleted');
      xpAmount = 10;
    }
    
    if (xpAmount > 0) {
      const { levelUp, newLevel } = addXP(xpAmount);
      if (levelUp) {
        showToast("⭐ Level Up", `Level ${newLevel} Reached`, "levelup");
      }
    }
    
    const newAchievements = checkAchievements();
    newAchievements.forEach(title => {
      const allAch = getAchievements();
      const achObj = allAch.find(a => a.title === title);
      const desc = achObj ? achObj.description : "";
      showToast("🏆 Achievement Unlocked", `${title}\n${desc}`, "achievement");
    });
    
    refreshGamificationState();
  };

  const [dbCompletedCount, setDbCompletedCount] = useState<number | null>(null);
  const [roadmapNodes, setRoadmapNodes] = useState<any[]>([]);
  const [attempts, setAttempts] = useState<any[]>([]);
  const [questionStartTime, setQuestionStartTime] = useState<number>(0);
  const [aiTip, setAiTip] = useState<string>("Loading dynamic study recommendation from Gemini AI...");
  const [aiTipLoading, setAiTipLoading] = useState(true);
  
  // AI Chat Bubble state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<any[]>([
    { role: 'model', text: "Hi! I'm your AptivonAI GED Tutor. How can I help you study today?" }
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Quiz Modal State
  const [activeQuiz, setActiveQuiz] = useState<{
    title: string;
    questions: QuizQuestion[];
    missionIndex?: number;
  } | null>(null);
  const [quizQuestionIndex, setQuizQuestionIndex] = useState(0);
  const [quizSelectedOption, setQuizSelectedOption] = useState<number | null>(null);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [retestAnswers, setRetestAnswers] = useState<{ topic: string; isCorrect: boolean }[]>([]);
  const [activeRetestResult, setActiveRetestResult] = useState<any | null>(null);

  // Dynamic Dashboard metrics
  let phase = "Phase 2: Core Mastery";
  if (level === 'beginner') phase = "Phase 1: Foundation Building";
  else if (level === 'advanced') phase = "Phase 3: Exam Readiness";

  const overallMastery = getOverallMastery();
  const readiness = overallMastery !== null ? overallMastery : 0;

  const weakAreas = getWeakAreas();
  const strongAreas = getStrongAreas();
  const improvementPriorities = getImprovementPriority();
  const recommendations = generateRecommendations();
  const nextActionRec = recommendations[0] || null;
  const recoveryPlan = getRecoveryPlan();

  const readinessResult = calculateReadiness(
    roadmapProgress?.completed ?? 0,
    roadmapProgress?.total ?? 0
  );
  const passPrediction = generatePassPrediction(
    roadmapProgress?.completed ?? 0,
    roadmapProgress?.total ?? 0
  );
  const retestStatus = getDiagnosticRetestStatus();
  const criticalWeakAreas = weakAreas.filter(area => area.mastery < 40);

  const dailyFocus = generateDailyFocus();
  const coachMessage = generateCoachMessage(readinessResult?.readinessScore ?? 0);
  const weeklyAdvice = generateWeeklyAdvice(readinessResult?.readinessScore ?? 0);
  const coachingInsights = generateInsights();
  const [motivationMessage] = useState(() => generateMotivationMessage());

  const adjStats = getAdjustmentStats();
  const currentAdjustments = generateRoadmapAdjustments();
  const adjustedRoadmapNodes = getAdjustedRoadmap(roadmapNodes);
  const studyPlan = getStudyPlan(
    onboardingData,
    readinessResult?.readinessScore ?? 0,
    passPrediction?.passProbability ?? 0,
    roadmapNodes
  );

  const activeNode = adjustedRoadmapNodes.find(n => n.status === 'current') || adjustedRoadmapNodes[0] || {
    topic: level === 'beginner' 
      ? `GED Foundations: ${pSubj.label} Intro` 
      : (level === 'advanced' ? `${pSubj.label} Exam Simulation Drill` : `${pSubj.label} Core Skills Sprint`),
    reason: level === 'beginner' 
      ? `Start from the basics of ${pSubj.label}. This is the highest-value starting point for new learners.` 
      : (level === 'advanced' ? `Practice under real exam conditions. This mission targets your remaining weak points before test day.` : `Reinforce the core ${pSubj.label} concepts you need most. Targeted at your specific gaps.`),
    estimated_minutes: time === '15_min' ? 15 : (time === '1_hour' ? 45 : (time === 'flexible' ? 20 : 30)),
    xp_reward: time === '15_min' ? 20 : (time === '1_hour' ? 100 : (time === 'flexible' ? 35 : 50)),
    subject: pSubj.label
  };

  const getSubjectKey = (subjectName: string) => {
    const s = (subjectName || '').toLowerCase();
    if (s.includes('math')) return 'math';
    if (s.includes('reading') || s.includes('language')) return 'reading';
    if (s.includes('science')) return 'science';
    if (s.includes('social') || s.includes('globe')) return 'social';
    return 'math';
  };

  const currentSubjectKey = todaysMission ? getSubjectKey(todaysMission.subject) : primarySubject;
  const displaySubject = subjectMap[currentSubjectKey] || pSubj;

  const missionTitle = todaysMission ? todaysMission.topic : activeNode.topic;
  const missionDesc = todaysMission 
    ? (todaysMission.reason || `Focus on your ${displaySubject.label.toLowerCase()} study plan.`) 
    : activeNode.reason;
  const missionTime = todaysMission ? `${todaysMission.estimated_minutes} mins` : `${activeNode.estimated_minutes} mins`;
  const missionXP = todaysMission ? todaysMission.xp_reward : activeNode.xp_reward;

  let timelineSubtitle = "You're on a 3-day streak. Keep the momentum going.";
  let timelineBadge = "3 Day Streak";

  if (timeline === '30_days') {
    timelineSubtitle = "Your exam is in less than 30 days. Let's make every day count.";
    timelineBadge = "30 Days to Exam";
  } else if (timeline === '2_months') {
    timelineSubtitle = "You have about 8 weeks left. A steady pace wins the race.";
    timelineBadge = "Week 1 of 8";
  } else if (timeline === '3_6_months') {
    timelineSubtitle = "You have plenty of time. Focus on deep understanding.";
    timelineBadge = "Long-Term Prep";
  } else if (timeline === 'exploring') {
    timelineSubtitle = "No pressure. We're here to help you explore your options.";
    timelineBadge = "Exploring Route";
  }

  let aptivonSaysHeading = `${pSubj.label} is your fastest score booster right now.`;
  
  const defaultAptivonTips: Record<string, string> = {
    math: "Math is the most learnable subject on the GED with the right daily structure. Short focused sessions on algebra build your score faster than any other topic.",
    reading: "Reading comprehension questions appear across all 4 GED subjects. Master passage analysis today and your score improves in every section.",
    science: "Science questions test reasoning, not memorization. Master the data interpretation pattern today and you'll recognize it on every Science question on exam day.",
    social: "Social Studies has the most predictable question patterns on the GED. Learn the framework once and it applies to every history, civics, and economics question."
  };

  let aptivonSaysBody = defaultAptivonTips[primarySubject] || defaultAptivonTips.math;

  if (struggle === 'dont_know_start') {
    aptivonSaysBody = `Since you weren't sure where to start, we've mapped a path beginning with your highest-impact area: ${pSubj.label}.`;
  } else if (struggle === 'struggle_math') {
    aptivonSaysBody = `Math can be intimidating, but we've broken it down into bite-sized missions. Let's tackle it together.`;
  } else if (struggle === 'lose_motivation') {
    aptivonSaysBody = `Motivation follows action. Focus entirely on today's small mission. The streak will build your momentum naturally.`;
  } else if (struggle === 'failed_before') {
    aptivonSaysBody = `Past attempts don't matter. This system adapts to you. Completing today's ${pSubj.label} mission adds another concrete win.`;
  } else if (struggle === 'run_out_time') {
    aptivonSaysBody = `We're prioritizing ${pSubj.label} speed drills. Consistently practicing under simulated pressure will increase your exam-day speed.`;
  } else if (struggle === 'forget_learn') {
    aptivonSaysBody = `We'll use spaced repetition on ${pSubj.label} concepts so they stick permanently. Reviewing today's mission will lock in your progress.`;
  }

  const masteryOrder = [primarySubject, ...Object.keys(subjectMap).filter(k => k !== primarySubject)];
  const masteryData = masteryOrder.map(subjKey => {
    const sMap = subjectMap[subjKey];
    return {
      subject: sMap.label,
      pct: getSubjectMastery(sMap.label),
      icon: sMap.icon,
      color: sMap.color
    };
  });

  // Dynamic Question Databases based on active subject selection
  const subjectQuizzes: Record<string, QuizQuestion[]> = {
    math: [
      {
        id: 1,
        question: "Solve for x:  3x - 7 = 14",
        options: ["x = 5", "x = 7", "x = 9", "x = 3"],
        correct: 1,
        explanation: "First, add 7 to both sides of the equation: 3x = 21. Then, divide both sides by 3 to isolate x: x = 7."
      },
      {
        id: 2,
        question: "What is the slope of the line represented by the equation: y = -2x + 5 ?",
        options: ["5", "2", "-2", "-1/2"],
        correct: 2,
        explanation: "In the slope-intercept form (y = mx + b), the coefficient 'm' represents the slope. For y = -2x + 5, the slope is -2."
      },
      {
        id: 3,
        question: "Find the area of a triangle with a base of 10 cm and a height of 6 cm.",
        options: ["60 cm²", "30 cm²", "16 cm²", "20 cm²"],
        correct: 1,
        explanation: "The formula for the area of a triangle is (1/2) * base * height. Here: (1/2) * 10 * 6 = 30 cm²."
      }
    ],
    reading: [
      {
        id: 1,
        question: "Choose the word that is a synonym for 'Paralyzed' in a reading context:",
        options: ["Active", "Immobilized", "Excited", "Free"],
        correct: 1,
        explanation: "Paralyzed refers to the state of being unable to move, act, or function. 'Immobilized' has the exact same meaning."
      },
      {
        id: 2,
        question: "Identify the main theme of a passage where a character repeatedly fails but succeeds through consistency.",
        options: ["Success requires luck", "Failure is permanent", "Perseverance leads to growth", "Consistency is irrelevant"],
        correct: 2,
        explanation: "The narrative focus on repeated trials and ultimate success highlights that perseverance and consistency yield growth and success."
      }
    ],
    science: [
      {
        id: 1,
        question: "Which organelle is commonly referred to as the powerhouse of the cell?",
        options: ["Nucleus", "Mitochondria", "Ribosome", "Chloroplast"],
        correct: 1,
        explanation: "Mitochondria are membrane-bound organelles that generate most of the chemical energy needed to power the cell's biochemical reactions."
      },
      {
        id: 2,
        question: "What is the independent variable in an experiment testing how water volume affects plant growth?",
        options: ["Plant growth", "Type of soil", "Amount of water", "Height of the pot"],
        correct: 2,
        explanation: "The independent variable is the factor that the experimenter changes or manipulates (amount of water) to see how it affects the dependent variable (plant growth)."
      }
    ],
    social: [
      {
        id: 1,
        question: "Which document officially declared the United States' independence from Great Britain in 1776?",
        options: ["The Constitution", "The Bill of Rights", "The Declaration of Independence", "The Articles of Confederation"],
        correct: 2,
        explanation: "The Declaration of Independence was adopted on July 4, 1776, announcing that the thirteen colonies were sovereign states and no longer under British rule."
      },
      {
        id: 2,
        question: "Which branch of government is responsible for interpreting laws and the Constitution?",
        options: ["Legislative Branch", "Executive Branch", "Judicial Branch", "Federal Branch"],
        correct: 2,
        explanation: "The Judicial branch (the court system, headed by the Supreme Court) is responsible for interpreting laws, explaining the Constitution, and applying it to cases."
      }
    ]
  };

  const generateLocalRoadmap = (data: any) => {
    const levelVal = data.level || 'intermediate';
    const subjList = Array.isArray(data.subjects) && data.subjects.length > 0 ? data.subjects : ['math'];
    const timeVal = data.time || '30_min';
    const roadblockVal = data.struggle || 'dont_know_start';

    const subjectDisplayNames: Record<string, string> = {
      math: 'Math',
      reading: 'Reading',
      science: 'Science',
      social: 'Social Studies'
    };

    const topicsMap: Record<string, Record<string, string[]>> = {
      math: {
        beginner: ['Math Intro', 'Fractions & Decimals', 'Percentages & Ratios', 'Coordinate Planes', 'Basic Geometry'],
        intermediate: ['Algebra Basics', 'Linear Equations', 'Slope & Functions', 'Systems of Equations', 'Coordinate Geometry'],
        advanced: ['Quadratic Equations', 'Algebraic Word Problems', 'Functions Graphing', 'Data & Probability', 'Math Practice Exam']
      },
      reading: {
        beginner: ['Reading Intro', 'Main Idea Finder', 'Vocabulary in Context', 'Sentence Corrections', 'Fact vs Opinion'],
        intermediate: ['Passage Inference', 'Author Purpose Analysis', 'Grammar Foundations', 'Sentence Splicing', 'Comparative Texts'],
        advanced: ['Evaluating Arguments', 'Extended Response Writing', 'Complex Text Analysis', 'Editing & Syntax', 'Reading Practice Exam']
      },
      science: {
        beginner: ['Science Method Intro', 'Reading Data Tables', 'Identifying Variables', 'Hypothesis Testing', 'Science Inquiry'],
        intermediate: ['Data Trends Graphing', 'Cell Biology Basics', 'Genetics & Punnett Squares', 'Chemical Equations', 'Energy Transfer'],
        advanced: ['Evaluating Scientific Claims', 'Physics & Motion Formulas', 'Experimental Design', 'Science Passage Inferences', 'Science Practice Exam']
      },
      social: {
        beginner: ['Social Studies Intro', 'Timeline Analysis', 'Primary Sources', 'Civics Basics', 'Geography & Map Reading'],
        intermediate: ['Constitutional Principles', 'Branches of Government', 'Supply & Demand Economics', 'Landmark Documents', 'Historical Timelines'],
        advanced: ['Landmark Supreme Court Cases', 'Evaluating Historical Arguments', 'Political Cartoon Analysis', 'Electoral Systems', 'Social Studies Exam']
      }
    };

    let estMin = 30;
    let xpRew = 50;
    if (timeVal === '15_min') { estMin = 15; xpRew = 20; }
    else if (timeVal === '30_min') { estMin = 30; xpRew = 50; }
    else if (timeVal === '1_hour') { estMin = 60; xpRew = 100; }
    else if (timeVal === 'flexible') { estMin = 20; xpRew = 35; }

    const localNodes = [];
    for (let i = 0; i < 5; i++) {
      const subjKey = subjList[i % subjList.length] || 'math';
      const subjectName = subjectDisplayNames[subjKey] || 'Math';
      const topicsList = topicsMap[subjKey]?.[levelVal] || topicsMap.math.intermediate;
      const topic = topicsList[i % topicsList.length] || `Topic ${i + 1}`;

      let sessionType = (i === 0 || i === 4) ? 'review' : 'drill';

      let roadblockDetail = '';
      if (roadblockVal === 'struggle_math') roadblockDetail = ' Lays down core foundations to bypass math anxiety.';
      else if (roadblockVal === 'run_out_time') roadblockDetail = ' Integrates pacing indicators to help you beat the clock.';
      else if (roadblockVal === 'lose_motivation') roadblockDetail = ' A short, bite-sized mission to build habit consistency.';
      else if (roadblockVal === 'dont_know_start') roadblockDetail = ' Simple starting point to give you immediate direction.';
      else if (roadblockVal === 'failed_before') roadblockDetail = ' Focused on key concepts commonly tested on the exam.';
      else if (roadblockVal === 'forget_learn') roadblockDetail = ' Emphasizes review nodes to lock in concepts permanently.';

      const isPrimary = (subjKey === subjList[0]);
      const reason = (isPrimary 
        ? `Primary focus area in ${subjectName} to build score gains.` 
        : `Supporting module in ${subjectName} to round out your skills.`) + roadblockDetail;

      localNodes.push({
        position: i + 1,
        subject: subjectName,
        topic,
        session_type: sessionType,
        status: i === 0 ? 'current' : 'locked',
        estimated_minutes: estMin,
        xp_reward: xpRew,
        points_gain: i === 0 ? 2 : 1,
        reason
      });
    }
    return localNodes;
  };

  const fetchRoadmap = () => {
    if (!token) {
      setRoadmapNodes(generateLocalRoadmap(currentData));
      return;
    }
    const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api';
    fetch(`${apiUrl}/users/me/roadmap`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => {
      if (Array.isArray(data.roadmap)) {
        setRoadmapNodes(data.roadmap);
      } else {
        setRoadmapNodes(generateLocalRoadmap(currentData));
      }
    })
    .catch(err => {
      console.warn("Failed to fetch roadmap nodes, using fallback:", err);
      setRoadmapNodes(generateLocalRoadmap(currentData));
    });
  };

  const fetchAttempts = () => {
    if (!token) return;
    const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api';
    fetch(`${apiUrl}/users/me/question-attempts`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(data => {
      if (Array.isArray(data.attempts)) {
        setAttempts(data.attempts);
      }
    })
    .catch(err => {
      console.warn("Failed to fetch question attempts:", err);
    });
  };

  useEffect(() => {
    fetchRoadmap();
    fetchAttempts();
  }, [token, currentData]);

  // --- Effects ---

  // 1. Fetch AI Tip from Gemini via backend
  useEffect(() => {
    const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api';
    setAiTipLoading(true);
    
    fetch(`${apiUrl}/ai/next-action`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        weakSubject: pSubj.label,
        weakTopic: missionTitle
      })
    })
    .then(res => res.json())
    .then(data => {
      if (data.text) {
        setAiTip(data.text);
      } else {
        setAiTip(aptivonSaysBody);
      }
      setAiTipLoading(false);
    })
    .catch(err => {
      console.warn("Failed to fetch AI next action, using fallback:", err);
      setAiTip(aptivonSaysBody);
      setAiTipLoading(false);
    });
  }, [pSubj.label, missionTitle, aptivonSaysBody]);

  // 2. Load completions from backend and set missions state
  useEffect(() => {
    const durationMap: Record<string, number> = {
      '15_min': 15,
      '30_min': 30,
      '1_hour': 45,
      'flexible': 20
    };
    const activeDuration = durationMap[time] || 30;

    const missionPool = [
      { title: missionTitle, duration: activeDuration, xp: missionXP, type: pSubj.label, completed: false, active: true },
      { title: `${pSubj.label === 'Reading' ? 'Math' : 'Reading'} Confidence Drill`, duration: 15, xp: 40, type: pSubj.label === 'Reading' ? 'Math' : 'Reading', completed: false, active: false },
      { title: 'Science Data Quick Check', duration: 10, xp: 30, type: 'Science', completed: false, active: false },
      { title: 'Social Studies Fact Check', duration: 10, xp: 10, type: 'Social', completed: false, active: false }
    ];

    const missionCountMap: Record<string, number> = {
      '15_min': 1,
      '30_min': 2,
      '1_hour': 4,
      'flexible': 3
    };
    const maxMissions = missionCountMap[time] || 2;
    const baseMissions = missionPool.slice(0, maxMissions).map(m => ({
      ...m,
      time: `${m.duration} mins`
    }));
    
    if (token) {
      const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api';
      fetch(`${apiUrl}/users/me/progress`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data.progress)) {
          const completedTopics = new Set(
            data.progress
              .filter((p: any) => p.type === 'mission')
              .map((p: any) => p.topic)
          );
          
          const updatedMissions = baseMissions.map(m => {
            if (completedTopics.has(m.title)) {
              return { ...m, completed: true, active: false };
            }
            return m;
          });
          
          // Activate the first uncompleted mission
          let foundActive = false;
          const finalMissions = updatedMissions.map(m => {
            if (m.completed) return m;
            if (!foundActive) {
              foundActive = true;
              return { ...m, active: true };
            }
            return { ...m, active: false };
          });

          setMissions(finalMissions);
          
          // Calculate XP based on database completions
          const completedCount = data.progress.filter((p: any) => p.type === 'mission').length;
          setDbCompletedCount(completedCount);
          if (completedCount === 0) {
            setTotalXp(0);
          } else {
            setTotalXp(550 + (completedCount * 50));
          }
        } else {
          setMissions(baseMissions);
          setDbCompletedCount(0);
          setTotalXp(0);
        }
      })
      .catch(err => {
        console.error("Failed to load user progress:", err);
        setMissions(baseMissions);
        setDbCompletedCount(0);
        setTotalXp(0);
      });
    } else {
      setMissions(baseMissions);
      setDbCompletedCount(0);
      setTotalXp(0);
    }
  }, [missionTitle, time, missionXP, pSubj.label, token, level]);

  // Scroll chat to bottom
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, chatLoading]);

  const loadDashboardData = async () => {
    if (!user?.id) return;
    setLoading(true);
    setError(null);
    try {
      const [mission, progress] = await Promise.all([
        getTodaysMission(user.id),
        getRoadmapProgress(user.id)
      ]);
      setTodaysMission(mission);
      setRoadmapProgress(progress);
    } catch (err: any) {
      console.error("Dashboard engine data load failed:", err);
      setError(err?.message || "Unable to load study roadmap.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
    loadRevisions();
    loadStreakInfo();
    refreshGamificationState();
  }, [user?.id]);

  const handleStartMission = (customNode?: any) => {
    const targetNode = customNode || todaysMission || activeNode;
    const topic = targetNode?.topic || "Math Foundations";
    const lesson = LESSONS[topic] || DEFAULT_LESSON;
    setActiveLesson({
      id: targetNode?.id || activeNode.id,
      topic,
      content: lesson.content,
      estimated_minutes: targetNode?.estimated_minutes || activeNode.estimated_minutes || 15,
      xp_reward: targetNode?.xp_reward || activeNode.xp_reward || 20,
      subject: targetNode?.subject || activeNode.subject || "Math"
    });
    setCompletionSuccess(false);

    // Reset Quiz state parameters
    setQuizActive(false);
    setQuizQuestions([]);
    setQuizCurrentIndex(0);
    setPracticeSelectedOption(null);
    setPracticeAnswered(false);
    setQuizAnswers([]);
    setQuizResult(null);
  };

  const handleStartPractice = () => {
    if (!activeLesson) return;
    const questions = getQuestionsByTopic(activeLesson.topic);
    setQuizQuestions(questions);
    setQuizActive(true);
    setQuizCurrentIndex(0);
    setPracticeSelectedOption(null);
    setPracticeAnswered(false);
    setQuizAnswers([]);
    setQuizResult(null);
  };

  const handleQuizSubmitAnswer = () => {
    if (practiceSelectedOption === null || practiceAnswered || quizQuestions.length === 0) return;
    
    const currentQ = quizQuestions[quizCurrentIndex];
    const { isCorrect } = evaluateQuizAnswer(currentQ, practiceSelectedOption);
    
    // Track answer
    setQuizAnswers(prev => [...prev, { isCorrect }]);
    setPracticeAnswered(true);
  };

  const handleQuizNextQuestion = () => {
    if (quizCurrentIndex < quizQuestions.length - 1) {
      setQuizCurrentIndex(prev => prev + 1);
      setPracticeSelectedOption(null);
      setPracticeAnswered(false);
    } else {
      // Quiz complete! Calculate final results
      const finalResult = calculateQuizResult(quizAnswers);
      setQuizResult(finalResult);
      
      // Record quiz result for mastery tracking
      if (activeLesson) {
        recordQuizResult(
          activeLesson.topic,
          activeLesson.subject,
          finalResult.correctAnswers,
          finalResult.totalQuestions
        );
        loadRevisions();
        recordStudyActivity("quiz");
        loadStreakInfo();
        const scorePct = Math.round((finalResult.correctAnswers / finalResult.totalQuestions) * 100);
        processGamificationEvent('quiz', scorePct);
      }
      
      setQuizActive(false);
    }
  };

  const handleRetryQuiz = () => {
    setQuizActive(true);
    setQuizCurrentIndex(0);
    setPracticeSelectedOption(null);
    setPracticeAnswered(false);
    setQuizAnswers([]);
    setQuizResult(null);
  };

  const handleCompleteMission = async () => {
    if (!user?.id || !activeLesson || completing) return;
    setCompleting(true);
    try {
      const isRecovery = activeLesson.id && String(activeLesson.id).startsWith('recovery_');
      if (user.id === "demo-user-id") {
        // Fallback for Demo Mode: manually advance client-side roadmap
        if (!isRecovery) {
          const updatedNodes = roadmapNodes.map(node => {
            if (node.topic === activeLesson.topic) {
              return { ...node, status: 'completed', completed_at: new Date().toISOString() };
            }
            if (node.position === activeNode.position + 1) {
              return { ...node, status: 'current', unlocked_at: new Date().toISOString() };
            }
            return node;
          });
          setRoadmapNodes(updatedNodes);
          
          // Mock progress metrics updates
          const total = updatedNodes.length;
          const completed = updatedNodes.filter(n => n.status === 'completed').length;
          setRoadmapProgress({
            completed,
            total,
            percentage: Math.round((completed / total) * 100),
            progress: completed / total
          });
          
          // Mock today's mission update
          const nextActiveNode = updatedNodes.find(n => n.status === 'current');
          setTodaysMission(nextActiveNode ? {
            position: nextActiveNode.position,
            subject: nextActiveNode.subject,
            topic: nextActiveNode.topic,
            estimated_minutes: nextActiveNode.estimated_minutes,
            xp_reward: nextActiveNode.xp_reward,
            status: nextActiveNode.status
          } : null);
        }
        
        // Update dashboard XP and completed counts
        if (isRecovery) {
          incrementStat('missionsCompleted');
          const { levelUp, newLevel } = addXP(25);
          if (levelUp) {
            showToast("⭐ Level Up", `Level ${newLevel} Reached`, "levelup");
          }
          refreshGamificationState();
        } else {
          processGamificationEvent('mission');
        }
        setDbCompletedCount(prev => (prev === null ? 1 : prev + 1));
      } else {
        // Real authenticated DB update
        await completeAndAdvanceMission(user.id, activeLesson.id);
        
        // Refresh live data
        await Promise.all([
          loadDashboardData(),
          fetchRoadmap(),
          fetchAttempts()
        ]);
        
        // Update XP/metrics locally so the client feedback aligns
        if (isRecovery) {
          incrementStat('missionsCompleted');
          const { levelUp, newLevel } = addXP(25);
          if (levelUp) {
            showToast("⭐ Level Up", `Level ${newLevel} Reached`, "levelup");
          }
          refreshGamificationState();
        } else {
          processGamificationEvent('mission');
        }
        setDbCompletedCount(prev => (prev === null ? 1 : prev + 1));
      }
      setCompletionSuccess(true);
    } catch (err: any) {
      console.error("Failed to complete mission:", err);
    } finally {
      setCompleting(false);
    }
  };

  // --- Handlers ---

  // Trigger Quiz Modal
  const startQuiz = (index: number) => {
    const mission = missions[index];
    if (!mission || mission.completed || !mission.active) return;

    // Get matching questions database
    const questions = subjectQuizzes[primarySubject] || subjectQuizzes.math;
    
    // Set up modal parameters
    setQuizQuestionIndex(0);
    setQuizSelectedOption(null);
    setQuizAnswered(false);
    setQuizScore(0);
    setQuizFinished(false);
    setQuestionStartTime(Date.now());
    setActiveQuiz({
      title: mission.title,
      questions,
      missionIndex: index
    });
  };

  // Submit selected option in quiz
  const handleQuizAnswer = async () => {
    if (quizSelectedOption === null || quizAnswered || !activeQuiz) return;
    
    const currentQ = activeQuiz.questions[quizQuestionIndex];
    const isCorrect = quizSelectedOption === currentQ.correct;
    
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
    }
    setQuizAnswered(true);
    if (activeQuiz.title === "Diagnostic Retest") {
      const topicName = currentQ.topic || "General";
      setRetestAnswers(prev => [...prev, { topic: topicName, isCorrect }]);
    }

    // Track attempt details
    const timeSpent = Math.round((Date.now() - questionStartTime) / 1000);
    const confidence = isCorrect ? (timeSpent < 12 ? "high" : "medium") : "low";
    
    const attemptPayload = {
      question_id: String(currentQ.id),
      subject: activeQuiz.title.includes("Math") ? "Math" : (activeQuiz.title.includes("Reading") || activeQuiz.title.includes("Language") ? "Reading" : (activeQuiz.title.includes("Science") ? "Science" : "Social Studies")),
      topic: activeQuiz.title,
      difficulty: "medium",
      selected_answer: currentQ.options[quizSelectedOption],
      correct_answer: currentQ.options[currentQ.correct],
      is_correct: isCorrect,
      confidence,
      time_spent_seconds: timeSpent
    };

    if (token) {
      try {
        const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api';
        await fetch(`${apiUrl}/users/me/question-attempts`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(attemptPayload)
        });
      } catch (err) {
        console.error("Failed to log question attempt to backend:", err);
      }
    } else {
      // Local state fallback (Demo Mode)
      setAttempts(prev => [...prev, { ...attemptPayload, id: String(Date.now()), created_at: new Date().toISOString() }]);
    }
  };

  // Move to next question or complete quiz
  const handleQuizNext = async () => {
    if (!activeQuiz) return;
    
    const isLast = quizQuestionIndex === activeQuiz.questions.length - 1;
    if (isLast) {
      setQuizFinished(true);
      
      if (activeQuiz.title === "Diagnostic Retest") {
        const result = recordRetestResult(retestAnswers);
        setActiveRetestResult(result);
        addXP(50);
        checkAchievements();
        recordStudyActivity("mission");
        loadStreakInfo();
        return;
      }
      
      // Save mission progress to backend on success
      const missionIdx = activeQuiz.missionIndex;
      if (missionIdx !== undefined) {
        const mission = missions[missionIdx];
        
        // Update local state
        const newMissions = [...missions];
        newMissions[missionIdx] = { ...mission, completed: true, active: false };
        
        let foundActive = false;
        const finalMissions = newMissions.map((m) => {
          if (m.completed) return m;
          if (!foundActive) {
            foundActive = true;
            return { ...m, active: true };
          }
          return { ...m, active: false };
        });
        setMissions(finalMissions);
        
        // Increment XP & process gamification events
        const isRecoveryMission = missionIdx === 0 && (activeNode as any).isRecovery;
        if (isRecoveryMission) {
          incrementStat('missionsCompleted');
          const { levelUp, newLevel } = addXP(25);
          if (levelUp) {
            showToast("⭐ Level Up", `Level ${newLevel} Reached`, "levelup");
          }
          const scorePct = Math.round((quizScore / activeQuiz.questions.length) * 100);
          processGamificationEvent('quiz', scorePct);
          refreshGamificationState();
        } else {
          processGamificationEvent('mission');
          const scorePct = Math.round((quizScore / activeQuiz.questions.length) * 100);
          processGamificationEvent('quiz', scorePct);
        }
        setDbCompletedCount(prev => (prev === null ? 1 : prev + 1));

        // API Save
        if (token) {
          try {
            const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api';
            await fetch(`${apiUrl}/users/me/progress`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify({
                subject: mission.type,
                score: Math.round((quizScore / activeQuiz.questions.length) * 100),
                topic: mission.title,
                type: 'mission'
              })
            });

            recordQuizResult(
              mission.title,
              mission.type,
              quizScore,
              activeQuiz.questions.length
            );
            fetchRoadmap();
            fetchAttempts();
            loadRevisions();
            recordStudyActivity("mission");
            loadStreakInfo();
          } catch (err) {
            console.error("Failed to log mission progress:", err);
          }
        } else {
          // Demo Mode fallback: manually advance local roadmap nodes!
          const isRecovery = activeNode.isRecovery === true;
          if (!isRecovery) {
            const updatedNodes = roadmapNodes.map(node => {
              if (node.topic === mission.title) {
                return { ...node, status: 'completed', completed_at: new Date().toISOString() };
              }
              if (node.position === activeNode.position + 1) {
                return { ...node, status: 'current', unlocked_at: new Date().toISOString() };
              }
              return node;
            });
            setRoadmapNodes(updatedNodes);
          }

          recordQuizResult(
            mission.title,
            mission.type,
            quizScore,
            activeQuiz.questions.length
          );
          loadRevisions();
          recordStudyActivity("mission");
          loadStreakInfo();
        }
      }
    } else {
      setQuizQuestionIndex(prev => prev + 1);
      setQuizSelectedOption(null);
      setQuizAnswered(false);
      setQuestionStartTime(Date.now());
    }
  };

  // Send AI Chat message
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatLoading) return;

    const userMsg = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatLoading(true);

    try {
      const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api';
      
      // Build proper chat payload
      const history = chatMessages.map(m => ({
        role: m.role === 'model' ? 'model' : 'user',
        text: m.text
      }));
      const payload = [...history, { role: 'user', text: userMsg }];

      const response = await fetch(`${apiUrl}/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ messages: payload })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Gemini error');
      }

      setChatMessages(prev => [...prev, { role: 'model', text: data.text }]);
    } catch (err) {
      console.warn("AI Chat error, using fallback response:", err);
      // Encourage fallback tutor reply
      setChatMessages(prev => [...prev, { 
        role: 'model', 
        text: "I'm having trouble reaching the main servers, but let's remember: to isolate a variable, do the same operation on both sides of the equation. You've got this!" 
      }]);
    } finally {
      setChatLoading(false);
    }
  };

  const getGreetingName = () => {
    const rawFirstName = currentData.firstName || user?.user_metadata?.firstName || user?.firstName;
    if (rawFirstName && typeof rawFirstName === 'string' && rawFirstName.trim()) {
      const cleaned = rawFirstName.trim();
      const emailPrefix = user?.email ? user.email.split('@')[0] : '';
      const isTechnical = cleaned.includes('@') || 
                          cleaned.toLowerCase() === emailPrefix.toLowerCase() ||
                          /\d/.test(cleaned);
      if (!isTechnical) {
        return cleaned;
      }
    }

    const rawDisplayName = displayName || user?.name || user?.user_metadata?.name;
    if (rawDisplayName && typeof rawDisplayName === 'string' && rawDisplayName.trim()) {
      const firstWord = rawDisplayName.trim().split(' ')[0];
      const emailPrefix = user?.email ? user.email.split('@')[0] : '';
      const isTechnical = firstWord.includes('@') || 
                          firstWord.toLowerCase() === emailPrefix.toLowerCase() ||
                          /\d/.test(firstWord);
      if (!isTechnical) {
        return firstWord;
      }
    }

    return '';
  };

  const greetName = getGreetingName();
  const greetingText = greetName ? `Welcome back, ${greetName}.` : 'Welcome back.';
  const isNewUser = dbCompletedCount === 0 && totalXp === 0;

  const getNextBestAction = () => {
    switch (struggle) {
      case 'dont_know_start':
        return {
          text: `Start your first ${pSubj.label} mission →`,
          action: () => startQuiz(0)
        };
      case 'struggle_math':
        return {
          text: "Begin today's Math foundation drill →",
          action: () => startQuiz(0)
        };
      case 'lose_motivation':
        return {
          text: "Complete 1 mission to earn your first XP →",
          action: () => startQuiz(0)
        };
      case 'failed_before':
        return {
          text: "See exactly what's on your roadmap →",
          action: () => setActiveTab('roadmap')
        };
      case 'run_out_time':
        return {
          text: "Try a 10-min timed practice drill →",
          action: () => startQuiz(0)
        };
      case 'forget_learn':
        return {
          text: "Review your last lesson summary →",
          action: () => startQuiz(0)
        };
      default:
        return {
          text: `Start your first ${pSubj.label} mission →`,
          action: () => startQuiz(0)
        };
    }
  };
  const nextAction = getNextBestAction();

  const goalMap: Record<string, number> = {
    '15_min': 15,
    '30_min': 30,
    '1_hour': 60,
    'flexible': 45
  };
  const goalMins = goalMap[time] || 30;
  const completedCount = missions.filter(m => m.completed).length;
  const minsDone = completedCount * 15;
  const minsRemaining = Math.max(0, goalMins - minsDone);

  if (!user?.id) {
    return (
      <div className="min-h-screen bg-[#FDFDFD] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-brand-orange animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFD] font-sans text-brand-navy flex flex-col md:flex-row relative">
      
      {/* SIDEBAR - Desktop */}
      <aside className="hidden md:flex flex-col w-64 border-r border-brand-navy/5 bg-white p-6 justify-between sticky top-0 h-screen z-20">
        <div>
          <div className="flex items-center gap-2 mb-12">
            <div className="w-8 h-8 rounded-lg bg-brand-navy flex items-center justify-center">
              <div className="w-4 h-4 rounded-sm bg-brand-orange" />
            </div>
            <span className="font-black text-xl tracking-tight">AptivonAI</span>
          </div>

          <nav className="space-y-2">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: Layout },
              { id: 'roadmap', label: 'My Roadmap', icon: Target },
              { id: 'planner', label: 'Study Planner', icon: Calendar },
              { id: 'practice', label: 'Practice Exams', icon: BookOpen },
              { id: 'simulator', label: 'Exam Simulator', icon: GraduationCap },
              { id: 'mastery', label: 'Skill Mastery', icon: Award },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold transition-all cursor-pointer ${
                  activeTab === item.id 
                    ? 'bg-brand-navy text-white shadow-md' 
                    : 'text-brand-navy/50 hover:bg-brand-navy/5 hover:text-brand-navy'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div>
           <div className="p-4 rounded-2xl bg-brand-peach border border-brand-orange/10 mb-6">
              <div className="flex items-center gap-2 text-brand-orange font-bold text-sm mb-1">
                 <Zap className="w-4 h-4" /> Ready to upgrade?
              </div>
              <p className="text-xs text-brand-navy/60 mb-3 font-medium">Unlock unlimited practice exams and AI coaching.</p>
              <button className="w-full py-2 bg-white rounded-lg text-brand-navy font-bold text-xs shadow-sm hover:shadow transition-all cursor-pointer">Go Premium</button>
           </div>
           <button onClick={onLogout} className="flex items-center gap-2 text-brand-navy/40 hover:text-brand-navy font-bold text-sm px-4 transition-colors cursor-pointer">
              <LogOut className="w-4 h-4" /> Sign Out
           </button>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <main className="flex-1 w-full max-w-6xl mx-auto p-6 md:p-10 lg:p-12 pb-24 relative">
        
        {/* Mobile Header & Nav */}
        <header className="flex md:hidden items-center justify-between mb-8">
           <div className="flex items-center gap-2">
             <div className="w-8 h-8 rounded-lg bg-brand-navy flex items-center justify-center">
               <div className="w-4 h-4 rounded-sm bg-brand-orange" />
             </div>
             <span className="font-extrabold text-xl tracking-tight">AptivonAI</span>
           </div>
           <div className="flex items-center gap-2">
             <button onClick={onLogout} className="w-10 h-10 rounded-full bg-brand-navy/5 flex items-center justify-center text-brand-navy/60 hover:text-brand-navy">
               <LogOut className="w-4 h-4" />
             </button>
           </div>
        </header>

        {/* Dynamic Navigation for Mobile */}
        <div className="flex md:hidden bg-bg-warm p-1 rounded-full mb-8 border border-brand-navy/5 overflow-x-auto select-none">
           {['dashboard', 'roadmap', 'planner', 'practice', 'simulator', 'mastery'].map(tab => (
             <button
               key={tab}
               onClick={() => setActiveTab(tab as any)}
               className={`flex-1 py-2 px-3 rounded-full text-xs font-bold capitalize transition-all whitespace-nowrap ${
                 activeTab === tab ? 'bg-brand-navy text-white shadow-sm' : 'text-brand-navy/55'
               }`}
             >
               {tab === 'simulator' ? 'Simulator' : tab === 'planner' ? 'Planner' : tab}
             </button>
           ))}
        </div>

        {/* Top Header - Desktop Only */}
        <div className="hidden md:flex justify-between items-center mb-10">
           <div>
             <h1 className="text-3xl font-black tracking-tight">{greetingText}</h1>
             <p className="text-brand-navy/50 font-semibold mt-1">{timelineSubtitle}</p>
           </div>
           <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 bg-white border border-brand-navy/5 px-4 py-2 rounded-full shadow-sm">
                <Flame className="w-4 h-4 text-brand-orange" />
                <span className="font-bold text-sm">{timelineBadge}</span>
             </div>
             <div className="w-10 h-10 rounded-full bg-white border border-brand-navy/5 shadow-sm flex items-center justify-center relative cursor-pointer hover:bg-brand-navy/5 transition-colors">
                <Bell className="w-5 h-5 text-brand-navy/60" />
                <div className="absolute top-2 right-2 w-2 h-2 bg-brand-orange rounded-full animate-ping" />
             </div>
           </div>
        </div>

        <AnimatePresence mode="wait">
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-10"
            >
              {/* Top Hero & Intelligence Card */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">                {/* Main Hero Card or States */}
                {loading ? (
                  /* Loading state skeleton */
                  <div className="lg:col-span-2 relative bg-brand-navy rounded-[32px] p-8 md:p-10 overflow-hidden text-white shadow-2xl animate-pulse">
                     <div className="space-y-6">
                        <div className="h-6 bg-white/10 rounded-full w-32"></div>
                        <div className="space-y-2">
                           <div className="h-10 bg-white/20 rounded w-3/4 animate-pulse"></div>
                           <div className="h-4 bg-white/10 rounded w-1/2"></div>
                        </div>
                        <div className="flex gap-4">
                           <div className="h-8 bg-white/10 rounded-xl w-24"></div>
                           <div className="h-8 bg-white/10 rounded-xl w-24"></div>
                        </div>
                        <div className="h-12 bg-white/25 rounded-full w-48 mt-4"></div>
                     </div>
                  </div>
                ) : error ? (
                  /* Error state */
                  <div className="lg:col-span-2 relative bg-white border border-red-100 rounded-[32px] p-8 md:p-10 overflow-hidden text-brand-navy shadow-premium flex flex-col items-center justify-center text-center space-y-6">
                     <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
                        <AlertTriangle className="w-8 h-8 text-red-500" />
                     </div>
                     <div className="space-y-2">
                        <h2 className="text-2xl font-black text-red-600">Unable to load study roadmap.</h2>
                        <p className="text-brand-navy/50 text-sm font-semibold max-w-md">We encountered an error while fetching your active mission details. Please try again later.</p>
                     </div>
                  </div>
                ) : !todaysMission ? (
                  /* Empty state */
                  <div className="lg:col-span-2 relative bg-white border border-brand-navy/5 rounded-[32px] p-8 md:p-10 overflow-hidden text-brand-navy shadow-premium flex flex-col items-center justify-center text-center space-y-6">
                     <div className="w-16 h-16 rounded-full bg-brand-peach flex items-center justify-center">
                        <AlertTriangle className="w-8 h-8 text-brand-orange" />
                     </div>
                     <div className="space-y-2">
                        <h2 className="text-2xl font-black">No Active Mission Found</h2>
                        <p className="text-brand-navy/50 text-sm font-semibold max-w-md">Generate a study plan to begin.</p>
                     </div>
                     <button 
                       onClick={() => setActiveTab('roadmap')}
                       className="bg-brand-orange text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-brand-orange/90 shadow-xl shadow-brand-orange/20 transition-all flex items-center gap-2 transform active:scale-95 group w-max cursor-pointer"
                     >
                       Generate Study Plan
                       <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                     </button>
                  </div>
                ) : (
                  /* Main Hero Card with Real Data */
                  <div className="lg:col-span-2 relative bg-brand-navy rounded-[32px] p-8 md:p-10 overflow-hidden text-white shadow-2xl">
                     <div className="absolute top-0 right-0 w-64 h-64 bg-brand-orange/20 blur-[80px] rounded-full pointer-events-none" />
                     
                     <div className="relative z-10 flex flex-col md:flex-row gap-8 justify-between">
                        <div className="flex-1 space-y-6">
                           <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-full border border-white/10">
                             <Target className="w-4 h-4 text-brand-orange" />
                             <span className="text-xs font-black uppercase tracking-widest text-white/90">Today's Mission</span>
                           </div>
                           
                           <div>
                             <h2 className="text-3xl md:text-4xl font-extrabold leading-tight mb-2">{missionTitle}</h2>
                             <p className="text-white/60 text-sm font-semibold">Focus on your {displaySubject.label.toLowerCase()} study plan. This topic represents the highest-value segment for your readiness.</p>
                           </div>
  
                           <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
                             <div className="flex items-center gap-1.5 bg-black/20 px-3 py-2 rounded-xl">
                               <Clock className="w-4 h-4 text-brand-orange" />
                               {missionTime}
                             </div>
                             <div className="flex items-center gap-1.5 bg-black/20 px-3 py-2 rounded-xl">
                               <Zap className="w-4 h-4 text-yellow-400" /> +{missionXP} XP
                             </div>
                             <div className="flex items-center gap-1.5 bg-black/20 px-3 py-2 rounded-xl">
                               <TrendingUp className="w-4 h-4 text-green-400" /> +2% Readiness
                             </div>
                           </div>
  
                           <button 
                             onClick={handleStartMission}
                             className="bg-brand-orange text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-brand-orange/90 shadow-xl shadow-brand-orange/20 transition-all flex items-center gap-2 transform active:scale-95 group w-max cursor-pointer"
                           >
                             Start Today's Mission
                             <Play className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform fill-white" />
                           </button>
                         </div>
                         
                         <div className="shrink-0 flex flex-col items-center justify-center gap-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-5 md:p-6 min-w-[220px]">
                           {readinessResult === null ? (
                             <div className="text-center py-6">
                               <div className="text-xs font-black text-white/50 uppercase tracking-widest leading-normal">🎯 GED Readiness</div>
                               <div className="text-xs font-bold text-white/80 mt-3 max-w-[160px]">
                                 Take quizzes to calculate readiness.
                               </div>
                             </div>
                           ) : (
                             <>
                               {/* Circular Dial for Readiness */}
                               <div className="relative w-28 h-28 md:w-32 md:h-32">
                                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                    <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                                    <motion.circle 
                                      cx="50" cy="50" r="45" fill="none" 
                                      stroke="url(#orange-gradient)" 
                                      strokeWidth="8"
                                      strokeLinecap="round"
                                      initial={{ strokeDasharray: "283", strokeDashoffset: "283" }}
                                      animate={{ strokeDashoffset: `${283 - (283 * readinessResult.readinessScore) / 100}` }}
                                      transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
                                    />
                                    <defs>
                                      <linearGradient id="orange-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                        <stop offset="0%" stopColor="#FA7343" />
                                        <stop offset="100%" stopColor="#FF9B73" />
                                      </linearGradient>
                                    </defs>
                                  </svg>
                                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                     <span className="text-2xl md:text-3xl font-black">
                                       {readinessResult.readinessScore}%
                                     </span>
                                     <span className="text-[9px] font-bold text-white/50 uppercase tracking-widest leading-none mt-1">Readiness</span>
                                  </div>
                               </div>

                               {/* Level and Confidence */}
                               <div className="text-center">
                                 <div className="text-xs font-black text-white/90 uppercase tracking-widest px-2.5 py-1 bg-white/10 rounded-full border border-white/10">{readinessResult.level}</div>
                                 <div className="text-[9px] font-bold text-white/50 uppercase tracking-widest mt-2">
                                   Confidence: {readinessResult.confidenceScore}%
                                 </div>
                               </div>

                               {/* Contribution Breakdown */}
                               <div className="w-full space-y-1.5 pt-3 border-t border-white/10 text-[9px] font-semibold tracking-wider text-white/50">
                                 {(() => {
                                   const breakdown = getReadinessBreakdown(
                                     overallMastery || 0,
                                     readinessResult.weakAreaCount,
                                     roadmapProgress?.completed ?? 0,
                                     roadmapProgress?.total ?? 0,
                                     readinessResult.criticalWeakAreaCount
                                   );
                                   return (
                                     <>
                                       <div className="flex justify-between">
                                         <span>Mastery Score</span>
                                         <span className="text-white font-bold">+{breakdown.masteryContribution}%</span>
                                       </div>
                                       <div className="flex justify-between">
                                         <span>Weak Areas</span>
                                         <span className="text-white font-bold">+{breakdown.weakAreaContribution}%</span>
                                       </div>
                                       <div className="flex justify-between">
                                         <span>Missions</span>
                                         <span className="text-white font-bold">+{breakdown.completionContribution}%</span>
                                       </div>
                                       {breakdown.criticalWeakPenalty !== 0 && (
                                         <div className="flex justify-between text-red-400 font-bold">
                                           <span>Critical Penalty</span>
                                           <span>{breakdown.criticalWeakPenalty}%</span>
                                         </div>
                                       )}
                                     </>
                                   );
                                 })()}
                               </div>
                             </>
                           )}
                         </div>
                       </div>
                   </div>
                 )}
                 
                 {/* Smart Intelligence Layer (Aptivon Says) */}
                 <div className="bg-white rounded-[32px] p-8 border border-brand-navy/5 shadow-premium flex flex-col justify-between relative overflow-hidden group hover:border-brand-orange/20 transition-colors">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-brand-peach/50 blur-[40px] rounded-full pointer-events-none group-hover:bg-brand-orange/10 transition-colors" />
                     
                     <div className="space-y-6 relative z-10">
                       <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-brand-peach flex items-center justify-center animate-pulse">
                            <Sparkles className="w-4 h-4 text-brand-orange" />
                          </div>
                          <span className="text-xs font-black uppercase tracking-widest text-brand-orange">Aptivon Says</span>
                       </div>
                       
                       <div>
                         <h3 className="text-xl font-bold text-brand-navy leading-tight mb-2">{aptivonSaysHeading}</h3>
                         {aiTipLoading ? (
                           <div className="space-y-2 py-1 animate-pulse">
                             <div className="h-3 bg-brand-navy/10 rounded w-full"></div>
                             <div className="h-3 bg-brand-navy/10 rounded w-5/6"></div>
                             <div className="h-3 bg-brand-navy/10 rounded w-4/5"></div>
                           </div>
                         ) : (
                           <p className="text-brand-navy/60 text-sm font-semibold leading-relaxed">{aiTip}</p>
                         )}
                       </div>
                       
                       <div className="mt-8 pt-6 border-t border-brand-navy/5 relative z-10">
                          <div className="text-[10px] font-black uppercase tracking-widest text-brand-navy/40 mb-2">Next Best Action</div>
                          <button onClick={nextAction.action} className="w-full flex items-center justify-between bg-bg-warm hover:bg-brand-navy/5 p-3 rounded-2xl transition-colors text-left cursor-pointer">
                             <span className="font-bold text-sm text-brand-navy">{nextAction.text}</span>
                             <ChevronRight className="w-4 h-4 text-brand-navy/40" />
                          </button>
                       </div>
                     </div>
                 </div>
               </div>

               {/* 2-Column Dashboard layout */}
               <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                  
                  <div className="lg:col-span-2 space-y-10">
                     {/* Pass Predictor Widget */}
                     {passPrediction === null ? (
                       <div className="bg-white rounded-[32px] p-6 border border-brand-navy/5 shadow-premium space-y-4">
                         <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-brand-peach flex items-center justify-center">
                              <Target className="w-5 h-5 text-brand-orange" />
                            </div>
                            <h3 className="text-base font-bold text-brand-navy">🎯 GED Pass Predictor</h3>
                         </div>
                         <div className="text-center py-8 text-xs font-bold text-brand-navy/40">
                           Take quizzes to estimate your GED pass probability.
                         </div>
                       </div>
                     ) : (
                       <div className="bg-white rounded-[32px] p-6 md:p-8 border border-brand-navy/5 shadow-premium space-y-6 animate-fade-in">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                             <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center">
                                  <Target className="w-5 h-5 text-indigo-600" />
                                </div>
                                <h3 className="text-base font-bold text-brand-navy">🎯 GED Pass Predictor</h3>
                             </div>
                             <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                               passPrediction.trend === 'Improving' 
                                 ? 'bg-green-50 text-green-600 border border-green-100' 
                                 : passPrediction.trend === 'Declining'
                                   ? 'bg-red-50 text-red-600 border border-red-100'
                                   : 'bg-brand-peach text-brand-orange border border-brand-orange/10'
                             }`}>
                               Trend: {passPrediction.trend}
                             </span>
                          </div>

                          {/* Prediction Gauge & Details Grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                             {/* Circular Dial for Pass Probability */}
                             <div className="flex flex-col items-center justify-center py-4 bg-bg-warm/30 rounded-3xl border border-brand-navy/5 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50/50 blur-[30px] rounded-full pointer-events-none" />
                                <div className="relative w-28 h-28 md:w-32 md:h-32 z-10">
                                   <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                     <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(79, 70, 229, 0.08)" strokeWidth="8" />
                                     <motion.circle 
                                       cx="50" cy="50" r="45" fill="none" 
                                       stroke="url(#pass-gradient)" 
                                       strokeWidth="8"
                                       strokeLinecap="round"
                                       initial={{ strokeDasharray: "283", strokeDashoffset: "283" }}
                                       animate={{ strokeDashoffset: `${283 - (283 * passPrediction.passProbability) / 100}` }}
                                       transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
                                     />
                                     <defs>
                                       <linearGradient id="pass-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                         <stop offset="0%" stopColor="#4F46E5" />
                                         <stop offset="100%" stopColor="#06B6D4" />
                                       </linearGradient>
                                     </defs>
                                   </svg>
                                   <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                      <span className="text-2xl md:text-3xl font-black text-indigo-600">
                                        {passPrediction.passProbability}%
                                      </span>
                                      <span className="text-[9px] font-bold text-brand-navy/40 uppercase tracking-widest leading-none mt-1">Pass Chance</span>
                                   </div>
                                </div>
                                <div className="text-center mt-3 relative z-10">
                                  <div className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest leading-none">
                                    Confidence: {passPrediction.predictionConfidence}%
                                  </div>
                                </div>
                             </div>

                             {/* Details Grid */}
                             <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-3">
                                   <div className="p-3 bg-bg-warm/50 rounded-2xl border border-brand-navy/5 text-center">
                                      <div className="text-lg font-black text-brand-navy">
                                        {passPrediction.expectedScoreRange.min}–{passPrediction.expectedScoreRange.max}
                                      </div>
                                      <div className="text-[9px] font-black uppercase tracking-widest text-brand-navy/40 mt-0.5">Expected Score</div>
                                   </div>
                                   <div className="p-3 bg-bg-warm/50 rounded-2xl border border-brand-navy/5 text-center">
                                      <span className={`inline-block text-xs font-black px-2 py-0.5 rounded-full ${
                                        passPrediction.riskLevel === 'Low Risk' 
                                          ? 'bg-green-50 text-green-600 border border-green-100' 
                                          : passPrediction.riskLevel === 'Moderate Risk'
                                            ? 'bg-blue-50 text-blue-600 border border-blue-100'
                                            : 'bg-red-50 text-red-600 border border-red-100'
                                      }`}>
                                        {passPrediction.riskLevel}
                                      </span>
                                      <div className="text-[9px] font-black uppercase tracking-widest text-brand-navy/40 mt-1.5">Risk Level</div>
                                   </div>
                                </div>

                                <div className="p-4 bg-bg-warm/50 rounded-2xl border border-brand-navy/5 space-y-2">
                                   <div className="flex justify-between items-center text-xs">
                                      <span className="text-brand-navy/60 font-semibold">Estimated Readiness:</span>
                                      <span className="font-extrabold text-brand-navy">
                                        {passPrediction.estimatedWeeksToReady === 0 ? "Exam Ready" : `${passPrediction.estimatedWeeksToReady} Weeks`}
                                      </span>
                                   </div>
                                   <div className="flex justify-between items-center text-xs">
                                      <span className="text-brand-navy/60 font-semibold">Biggest Risk Factor:</span>
                                      <span className={`font-extrabold ${passPrediction.biggestRiskFactor === 'None' ? 'text-green-600' : 'text-red-500'}`}>
                                        {passPrediction.biggestRiskFactor}
                                      </span>
                                   </div>
                                </div>
                             </div>
                          </div>

                          {/* Contribution Breakdown */}
                          <div className="space-y-3 pt-4 border-t border-brand-navy/5">
                             <div className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest">
                                Prediction Breakdown Contributions
                             </div>
                             {(() => {
                               const breakdown = getPredictionBreakdown(
                                 roadmapProgress?.completed ?? 0,
                                 roadmapProgress?.total ?? 0
                               );
                               const factors = [
                                 { label: "Mastery (40%)", score: breakdown.mastery, color: "bg-indigo-600" },
                                 { label: "Readiness (30%)", score: breakdown.readiness, color: "bg-cyan-500" },
                                 { label: "Consistency (15%)", score: breakdown.consistency, color: "bg-brand-orange" },
                                 { label: "Revision Compliance (10%)", score: breakdown.revision, color: "bg-green-500" },
                                 { label: "XP Progress (5%)", score: breakdown.xp, color: "bg-purple-500" }
                               ];
                               return (
                                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {factors.map((f, i) => (
                                      <div key={i} className="space-y-1.5">
                                         <div className="flex justify-between text-xs font-semibold text-brand-navy/70">
                                            <span>{f.label}</span>
                                            <span className="font-extrabold">{f.score}%</span>
                                         </div>
                                         <div className="w-full bg-brand-navy/5 h-2 rounded-full overflow-hidden">
                                            <div className={`h-full rounded-full ${f.color}`} style={{ width: `${f.score}%` }} />
                                         </div>
                                      </div>
                                    ))}
                                 </div>
                               );
                             })()}
                          </div>
                       </div>
                      )}

                      {/* Diagnostic Retest Engine Widget */}
                      <div className="bg-white rounded-[32px] p-6 md:p-8 border border-brand-navy/5 shadow-premium space-y-6 animate-fade-in relative overflow-hidden">
                        {/* Background subtle elements */}
                        <div className="absolute top-0 right-0 w-24 h-24 bg-brand-orange/5 blur-[30px] rounded-full pointer-events-none" />
                        
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-brand-orange/10 flex items-center justify-center">
                              <Sparkles className="w-5 h-5 text-brand-orange" />
                            </div>
                            <h3 className="text-base font-bold text-brand-navy">⚡ Diagnostic Retest Engine</h3>
                          </div>
                          <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                            retestStatus.isDue 
                              ? 'bg-brand-peach text-brand-orange border border-brand-orange/10 animate-pulse' 
                              : 'bg-green-50 text-green-600 border border-green-100'
                          }`}>
                            Status: {retestStatus.isDue ? 'Due' : 'Up to Date'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                          <div className="space-y-4">
                            <p className="text-xs font-semibold text-brand-navy/60 leading-relaxed">
                              {retestStatus.isDue
                                ? "Evaluate your weak areas to boost your topic mastery levels and refine learning priorities. Retest includes 2 questions per weak area."
                                : "Your weak area evaluations are current. Keep completing quizzes to trigger the next scheduled evaluation."}
                            </p>
                            
                            <div className="flex flex-wrap gap-4 text-xs font-bold text-brand-navy/70">
                              <div>
                                <span className="text-brand-navy/40 font-semibold block uppercase text-[8px] tracking-wider font-mono">Weak Areas Due</span>
                                <span className="text-lg font-black text-brand-navy">{retestStatus.weakAreas.length}</span>
                              </div>
                              <div className="w-px bg-brand-navy/10 self-stretch" />
                              <div>
                                <span className="text-brand-navy/40 font-semibold block uppercase text-[8px] tracking-wider font-sans">Quizzes Done</span>
                                <span className="text-lg font-black text-brand-navy">{retestStatus.quizzesCompletedSinceLastRetest} / 3</span>
                              </div>
                              <div className="w-px bg-brand-navy/10 self-stretch" />
                              <div>
                                <span className="text-brand-navy/40 font-semibold block uppercase text-[8px] tracking-wider font-mono">Last Evaluated</span>
                                <span className="text-lg font-black text-brand-navy">
                                  {retestStatus.lastRetestAt ? new Date(retestStatus.lastRetestAt).toLocaleDateString() : "Never"}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="bg-bg-warm/30 rounded-3xl p-5 border border-brand-navy/5 space-y-4">
                            <h4 className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest">Retest Coverage</h4>
                            {retestStatus.weakAreas.length > 0 ? (
                              <div className="space-y-2">
                                {retestStatus.weakAreas.slice(0, 3).map((topic, idx) => (
                                  <div key={idx} className="flex items-center gap-2 text-xs font-bold text-brand-navy">
                                    <span className="w-1.5 h-1.5 rounded-full bg-brand-orange" />
                                    <span className="truncate max-w-[180px]">{topic}</span>
                                  </div>
                                ))}
                                {retestStatus.weakAreas.length > 3 && (
                                  <div className="text-[10px] font-bold text-brand-navy/40 pl-3.5">
                                    + {retestStatus.weakAreas.length - 3} more weak areas
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="text-xs font-bold text-brand-navy/40 py-2">
                                No weak areas to evaluate! Complete quizzes to find them.
                              </div>
                            )}
                          </div>
                        </div>

                        {retestStatus.weakAreas.length > 0 && (
                          <div className="pt-4 border-t border-brand-navy/5 flex justify-end gap-3 flex-wrap">
                            <button
                              onClick={() => {
                                const retestQuestions = generateRetestQuestions();
                                setQuizQuestionIndex(0);
                                setQuizSelectedOption(null);
                                setQuizAnswered(false);
                                setQuizScore(0);
                                setQuizFinished(false);
                                setQuestionStartTime(Date.now());
                                setRetestAnswers([]);
                                setActiveQuiz({
                                  title: "Diagnostic Retest",
                                  questions: retestQuestions
                                });
                              }}
                              className={`px-6 py-3 rounded-full font-bold text-xs cursor-pointer transition-all ${
                                retestStatus.isDue
                                  ? 'bg-brand-orange text-white shadow-lg shadow-brand-orange/20 hover:bg-brand-orange/90'
                                  : 'bg-brand-navy/5 text-brand-navy/60 hover:bg-brand-navy/15'
                              }`}
                            >
                              {retestStatus.isDue ? "Start Recommended Retest" : "Run Manual Retest"}
                            </button>
                          </div>
                        )}
                      </div>

                      {/* 🧠 Smart Roadmap Adjustments Card */}
                      <div className="bg-white rounded-[32px] p-6 md:p-8 border border-brand-navy/5 shadow-premium space-y-6 animate-fade-in relative overflow-hidden">
                        {/* Background subtle elements */}
                        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 blur-[30px] rounded-full pointer-events-none" />
                        
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center">
                              <Sparkles className="w-5 h-5 text-indigo-600" />
                            </div>
                            <h3 className="text-base font-bold text-brand-navy">🧠 Smart Roadmap Adjustments</h3>
                          </div>
                          <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                            adjStats.activeAdjustments > 0 
                              ? 'bg-indigo-50 text-indigo-600 border border-indigo-100 animate-pulse' 
                              : 'bg-green-50 text-green-600 border border-green-100'
                          }`}>
                            Status: {adjStats.activeAdjustments > 0 ? `${adjStats.activeAdjustments} Active` : 'Optimized'}
                          </span>
                        </div>

                        <p className="text-xs font-semibold text-brand-navy/60 leading-relaxed">
                          AptivonAI adjusts your roadmap in real-time based on assessment performance. Recovery sessions are automatically injected to address weak points.
                        </p>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-bold text-brand-navy/70 bg-bg-warm/20 rounded-3xl p-4 border border-brand-navy/5">
                          <div className="text-center sm:text-left">
                            <span className="text-brand-navy/40 font-semibold block uppercase text-[8px] tracking-wider font-mono">Active Rules</span>
                            <span className="text-lg font-black text-brand-navy">{adjStats.activeAdjustments}</span>
                          </div>
                          <div className="text-center sm:text-left border-l border-brand-navy/10 pl-2">
                            <span className="text-brand-navy/40 font-semibold block uppercase text-[8px] tracking-wider font-mono">Recovery Sessions</span>
                            <span className="text-lg font-black text-indigo-600">{adjStats.recoveryMissions}</span>
                          </div>
                          <div className="text-center sm:text-left border-l border-brand-navy/10 pl-2">
                            <span className="text-brand-navy/40 font-semibold block uppercase text-[8px] tracking-wider font-mono">Mastered Topics</span>
                            <span className="text-lg font-black text-green-600">{adjStats.masteredTopics}</span>
                          </div>
                          <div className="text-center sm:text-left border-l border-brand-navy/10 pl-2">
                            <span className="text-brand-navy/40 font-semibold block uppercase text-[8px] tracking-wider font-mono">Resolved</span>
                            <span className="text-lg font-black text-brand-navy/60">{adjStats.resolvedAdjustments}</span>
                          </div>
                        </div>

                        {currentAdjustments.length > 0 ? (
                          <div className="space-y-3">
                            <h4 className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest">Active Adjustments (Sorted by Impact)</h4>
                            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                              {currentAdjustments.slice(0, 5).map((adj: any) => (
                                <div key={adj.id} className="flex items-center justify-between p-3 rounded-2xl bg-white border border-brand-navy/5 shadow-sm text-xs gap-3">
                                  <div className="flex flex-col min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className="font-extrabold text-brand-navy truncate max-w-[150px]">{adj.topic}</span>
                                      <span className="text-[9px] font-bold text-brand-navy/40 uppercase tracking-wider">({adj.subject})</span>
                                    </div>
                                    <span className="text-[10px] text-brand-navy/55 font-semibold mt-0.5 line-clamp-1">{adj.reason}</span>
                                  </div>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-md ${
                                      adj.priority === 'high' 
                                        ? 'bg-red-50 text-red-600 border border-red-100' 
                                        : adj.priority === 'medium'
                                          ? 'bg-amber-50 text-amber-600 border border-amber-100'
                                          : 'bg-green-50 text-green-600 border border-green-100'
                                    }`}>
                                      {adj.priority}
                                    </span>
                                    <span className="text-[10px] font-black text-brand-navy/40 bg-brand-navy/5 px-2 py-0.5 rounded-md" title="Impact Score">
                                      {adj.impactScore}
                                    </span>
                                  </div>
                                </div>
                              ))}
                              {currentAdjustments.length > 5 && (
                                <div className="text-[10px] font-bold text-brand-navy/40 text-center pt-1">
                                  + {currentAdjustments.length - 5} more active adjustments
                                </div>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="text-center py-4 bg-green-50/20 rounded-2xl border border-green-100/50">
                            <span className="text-xs font-bold text-green-600">🎉 Roadmap fully optimized! No recovery sessions required.</span>
                          </div>
                        )}
                      </div>

                     {/* Daily Missions */}
                     <section className="space-y-6">
                        <h3 className="text-xl font-black text-brand-navy tracking-tight">Daily Missions</h3>
                        <div className="space-y-4">
                           {missions.map((mission, i) => (
                             <div 
                               key={i} 
                               onClick={() => {
                                 if (mission.active && !mission.completed) {
                                   if (i === 0) {
                                     handleStartMission();
                                   } else {
                                     startQuiz(i);
                                   }
                                 }
                               }}
                               className={`flex items-center p-4 sm:p-5 rounded-[24px] border transition-all cursor-pointer group ${
                                 mission.completed 
                                   ? 'bg-bg-warm/60 border-transparent opacity-60 cursor-not-allowed' 
                                   : mission.active 
                                     ? 'bg-white border-brand-orange/30 shadow-md ring-1 ring-brand-orange/10 hover:border-brand-orange/60' 
                                     : 'bg-white border-brand-navy/5 hover:border-brand-navy/25 opacity-70 cursor-not-allowed'
                               }`}
                             >
                                <div className="flex items-center gap-4 sm:gap-5 flex-1">
                                   <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                     mission.completed ? 'bg-green-100 text-green-600' : mission.active ? 'bg-brand-orange text-white' : 'bg-brand-navy/5 text-brand-navy/30'
                                   }`}>
                                      {mission.completed ? <CheckCircle2 className="w-6 h-6" /> : <Play className="w-5 h-5 ml-0.5 fill-current" />}
                                   </div>
                                   <div>
                                      <div className={`font-extrabold text-base sm:text-lg mb-0.5 ${mission.completed ? 'text-brand-navy/60 line-through' : 'text-brand-navy'}`}>{mission.title}</div>
                                      <div className="flex items-center gap-3 text-[10px] font-black text-brand-navy/40 uppercase tracking-widest">
                                         <span>{mission.type}</span>
                                         <span className="w-1 h-1 rounded-full bg-brand-navy/10" />
                                         <span>{mission.time}</span>
                                         {mission.active && !mission.completed && (
                                           <>
                                             <span className="w-1 h-1 rounded-full bg-brand-navy/10" />
                                             <span className="text-brand-orange font-bold">Active</span>
                                           </>
                                         )}
                                      </div>
                                   </div>
                                </div>
                                <div className={`hidden sm:flex items-center font-bold text-xs px-3 py-1.5 rounded-lg ${
                                  mission.completed ? 'text-green-600 bg-green-50' : 'text-brand-orange bg-brand-peach'
                                 }`}>
                                  +{mission.xp} XP
                                </div>
                             </div>
                           ))}
                        </div>
                     </section>

                     {/* Quick Recommended Drills based on improvements selection */}
                     {improvements.length > 0 && (
                       <section className="space-y-6">
                          <h3 className="text-xl font-black text-brand-navy tracking-tight mb-6">Tailored For Your Weaknesses</h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {improvements.map((imp: string) => {
                              const details: Record<string, { title: string, tag: string }> = {
                                basic_skills: { title: "Foundational Definitions Practice", tag: "Basic Skills" },
                                theoretical: { title: "Deeper Theoretical Explanations", tag: "Theory" },
                                question_answering: { title: "Multiple-Choice Solving Strategies", tag: "Strategy" },
                               quick_answer: { title: "Timed Recall & Speed Workouts", tag: "Speed Limit" },
                               time_limit: { title: "Practice under Exam Time Limits", tag: "Timing" },
                               practice_test: { title: "Full Simulation Practice Exam", tag: "Simulation" },
                               weaknesses: { title: "Specific Knowledge Gap Isolation", tag: "Focus Drill" }
                             };
                             const item = details[imp] || { title: "Personalized Review drill", tag: "Drill" };
                             return (
                               <div key={imp} className="p-5 rounded-2xl bg-white border border-brand-navy/5 shadow-sm hover:shadow-md transition-all flex justify-between items-center group cursor-pointer">
                                 <div>
                                   <span className="bg-brand-navy/5 text-brand-navy/70 text-[9px] font-black uppercase px-2 py-0.5 rounded-md">{item.tag}</span>
                                   <h4 className="font-bold text-sm text-brand-navy mt-2 group-hover:text-brand-orange transition-colors">{item.title}</h4>
                                 </div>
                                 <ChevronRight className="w-5 h-5 text-brand-navy/35 group-hover:translate-x-0.5 transition-transform" />
                               </div>
                             );
                           })}
                         </div>
                      </section>
                    )}
                 </div>

                 {/* Right Column */}
                 <div className="space-y-6">
                     {/* Study Roadmap Progress widget */}
                     <div className="bg-white rounded-[32px] p-6 border border-brand-navy/5 shadow-premium">
                        <h3 className="text-base font-bold text-brand-navy mb-6">Study Roadmap Progress</h3>
                        {loading ? (
                          <div className="space-y-4 animate-pulse">
                             <div className="grid grid-cols-2 gap-4">
                                <div className="h-20 bg-brand-navy/5 rounded-2xl"></div>
                                <div className="h-20 bg-brand-navy/5 rounded-2xl"></div>
                             </div>
                             <div className="h-3 bg-brand-navy/5 rounded-full w-full"></div>
                          </div>
                        ) : error ? (
                          <div className="text-xs text-brand-navy/40 py-4 text-center font-bold">Unable to load study roadmap.</div>
                        ) : (
                          <div className="space-y-4">
                             <div className="grid grid-cols-2 gap-4 mb-2">
                                <div className="bg-bg-warm rounded-2xl p-4 border border-brand-navy/5 text-center">
                                   <div className="text-2xl font-black text-brand-navy">{roadmapProgress?.completed ?? 0} / {roadmapProgress?.total ?? 0}</div>
                                   <div className="text-[10px] font-black uppercase tracking-widest text-brand-navy/40 mt-1">Missions Done</div>
                                </div>
                                <div className="bg-brand-peach/50 rounded-2xl p-4 border border-brand-orange/10 text-center">
                                   <div className="text-2xl font-black text-brand-orange">{roadmapProgress?.percentage ?? 0}%</div>
                                   <div className="text-[10px] font-black uppercase tracking-widest text-brand-orange/60 mt-1">Progress</div>
                                </div>
                             </div>
                             <div className="w-full bg-brand-navy/5 h-3 rounded-full overflow-hidden">
                                <div className="h-full rounded-full bg-brand-orange transition-all duration-500" style={{ width: `${roadmapProgress?.percentage ?? 0}%` }} />
                             </div>
                             <p className="text-xs font-semibold text-brand-navy/55 text-center leading-normal">
                               {roadmapProgress && roadmapProgress.completed === roadmapProgress.total 
                                 ? "Incredible work! You have completed your entire study roadmap."
                                 : `You've completed ${roadmapProgress?.completed ?? 0} out of ${roadmapProgress?.total ?? 0} missions on your roadmap.`}
                             </p>
                          </div>
                        )}
                     </div>

                    {/* 🎓 GED Exam Simulator Overview Card */}
                    <div 
                      onClick={() => setActiveTab('simulator')}
                      className="bg-white rounded-[32px] p-6 border border-brand-navy/5 shadow-premium space-y-6 cursor-pointer hover:border-brand-orange/45 hover:shadow-premium-hover transition-all duration-300 relative group overflow-hidden"
                    >
                      {/* Gradient glow hover effect */}
                      <div className="absolute -top-12 -right-12 w-24 h-24 bg-brand-orange/5 group-hover:bg-brand-orange/10 blur-xl rounded-full transition-all duration-300 pointer-events-none" />
                      
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-brand-orange/10 flex items-center justify-center text-brand-orange shrink-0">
                          <GraduationCap className="w-5 h-5" />
                        </div>
                        <h3 className="text-base font-bold text-brand-navy group-hover:text-brand-orange transition-colors">🎓 GED Exam Simulator</h3>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-bg-warm/40 group-hover:bg-bg-warm/75 rounded-2xl p-3 border border-brand-navy/5 text-center transition-all">
                          <div className="text-xl font-black text-brand-navy">
                            {(() => {
                              const best = getBestSimulation();
                              return best ? best.score : '—';
                            })()}
                          </div>
                          <div className="text-[8px] font-black uppercase tracking-widest text-brand-navy/40 mt-1">Best Score</div>
                        </div>

                        <div className="bg-bg-warm/40 group-hover:bg-bg-warm/75 rounded-2xl p-3 border border-brand-navy/5 text-center transition-all">
                          <div className="text-xl font-black text-brand-navy">
                            {getAverageSimulation() ?? '—'}
                          </div>
                          <div className="text-[8px] font-black uppercase tracking-widest text-brand-navy/40 mt-1">Avg Score</div>
                        </div>

                        <div className="bg-bg-warm/40 group-hover:bg-bg-warm/75 rounded-2xl p-3 border border-brand-navy/5 text-center transition-all">
                          <div className="text-xl font-black text-green-600">
                            {(() => {
                              const hist = getSimulationHistory().filter(s => s.completedAt);
                              if (hist.length === 0) return '0%';
                              const passes = hist.filter(s => s.passed).length;
                              return Math.round((passes / hist.length) * 100) + '%';
                            })()}
                          </div>
                          <div className="text-[8px] font-black uppercase tracking-widest text-brand-navy/40 mt-1">Pass Rate</div>
                        </div>

                        <div className="bg-bg-warm/40 group-hover:bg-bg-warm/75 rounded-2xl p-3 border border-brand-navy/5 text-center transition-all">
                          <div className="text-xl font-black text-indigo-600">
                            {getSimulationHistory().filter(s => s.completedAt).length}
                          </div>
                          <div className="text-[8px] font-black uppercase tracking-widest text-brand-navy/40 mt-1">Sim Count</div>
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center text-xs font-bold text-brand-navy/60 pt-3 border-t border-brand-navy/5 group-hover:text-brand-orange transition-colors">
                        <span>Go to Simulator</span>
                        <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>

                    {/* Smart Revision Queue Widget */}
                    <div className="bg-white rounded-[32px] p-6 border border-brand-navy/5 shadow-premium space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                           <div className="w-8 h-8 rounded-full bg-brand-navy/5 flex items-center justify-center">
                             <span className="text-base">🔄</span>
                           </div>
                           <h3 className="text-base font-bold text-brand-navy">Smart Revision Queue</h3>
                        </div>
                        {overdueRevisions.length > 0 && (
                          <span className="flex items-center gap-1 bg-red-50 text-red-600 border border-red-100 text-[10px] font-black uppercase px-2.5 py-1 rounded-full animate-pulse">
                            <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
                            {overdueRevisions.length} Overdue
                          </span>
                        )}
                      </div>

                      {todaysRevisions.length === 0 ? (
                        <div className="text-xs text-brand-navy/55 py-6 text-center font-bold border border-dashed border-brand-navy/5 rounded-2xl bg-bg-warm/30">
                          Great work! No revision sessions are due today.
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest">
                            Revision Due Today
                          </div>
                          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                            {todaysRevisions.map((item, idx) => {
                              const isOverdue = item.reviewDate < getTodayString();
                              return (
                                <div key={idx} className="p-4 rounded-2xl bg-bg-warm border border-brand-navy/5 space-y-2 flex flex-col justify-between">
                                  <div className="flex justify-between items-start">
                                    <div>
                                      <h4 className="font-extrabold text-sm text-brand-navy">{item.topic}</h4>
                                      <span className="text-[9px] font-black text-brand-navy/40 uppercase tracking-widest">
                                        {item.subject}
                                      </span>
                                    </div>
                                    <div className="flex flex-col items-end gap-1">
                                      <span className={"text-[9px] font-black uppercase px-2 py-0.5 rounded-md " + (
                                        item.priority === 'high' 
                                          ? 'bg-red-50 text-red-600 border border-red-100' 
                                          : item.priority === 'medium'
                                            ? 'bg-brand-peach text-brand-orange border border-brand-orange/10'
                                            : 'bg-green-50 text-green-600 border border-green-100'
                                      )}>
                                        {item.priority}
                                      </span>
                                      <span className={`text-[9px] font-bold ${isOverdue ? 'text-red-500' : 'text-brand-navy/40'}`}>
                                        Due: {isOverdue ? 'Overdue' : 'Today'}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="flex justify-between items-center pt-2 border-t border-brand-navy/5">
                                    <span className="text-[9px] font-semibold text-brand-navy/55">
                                      Reviews: {item.reviewCount || 0} · Mastery: {item.mastery}%
                                    </span>
                                    <button 
                                      onClick={() => {
                                        completeRevision(item.topic);
                                        recordStudyActivity("revision");
                                        loadRevisions();
                                        loadStreakInfo();
                                        processGamificationEvent('revision');
                                      }}
                                      className="px-2.5 py-1 bg-brand-navy text-white text-[10px] font-bold rounded-lg hover:bg-brand-orange hover:text-white transition-colors cursor-pointer"
                                    >
                                      Mark Reviewed
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-3 pt-4 border-t border-brand-navy/5 text-center text-xs font-bold">
                        <div className="p-3 bg-bg-warm rounded-2xl border border-brand-navy/5">
                          <div className="text-base font-black text-brand-navy">{revisionStats.totalScheduled}</div>
                          <div className="text-[9px] font-black uppercase tracking-widest text-brand-navy/40 mt-1">Total Scheduled</div>
                        </div>
                        <div className="p-3 bg-brand-peach/30 rounded-2xl border border-brand-orange/10">
                          <div className="text-base font-black text-brand-orange">{revisionStats.highPriority}</div>
                          <div className="text-[9px] font-black uppercase tracking-widest text-brand-orange/60 mt-1">High Priority</div>
                        </div>
                      </div>
                    </div>


                    {/* Study Streak Widget */}
                    {streakInfo && (
                      <div className="bg-white rounded-[32px] p-6 border border-brand-navy/5 shadow-premium space-y-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                             <div className="w-8 h-8 rounded-full bg-brand-peach/40 flex items-center justify-center animate-pulse">
                               <Flame className="w-5 h-5 text-brand-orange" />
                             </div>
                             <h3 className="text-base font-bold text-brand-navy">Study Streak</h3>
                          </div>
                          <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                            streakInfo.weeklyConsistency >= 80 
                              ? 'bg-green-50 text-green-600 border border-green-100' 
                              : streakInfo.weeklyConsistency >= 60 
                                ? 'bg-blue-50 text-blue-600 border border-blue-100' 
                                : streakInfo.weeklyConsistency >= 30 
                                  ? 'bg-brand-peach text-brand-orange border border-brand-orange/10' 
                                  : 'bg-red-50 text-red-600 border border-red-100'
                          }`}>
                            {getConsistencyLevel(streakInfo.weeklyConsistency)}
                          </span>
                        </div>

                        {/* Large Streak Display */}
                        <div className="flex items-center justify-around bg-bg-warm/50 rounded-2xl p-4 border border-brand-navy/5">
                          <div className="text-center">
                            <span className="text-3xl font-black text-brand-navy flex items-center justify-center gap-1">
                              {streakInfo.currentStreak} <span className="text-base font-normal text-brand-navy/50">days</span>
                            </span>
                            <span className="text-[9px] font-black uppercase tracking-widest text-brand-navy/40 mt-1 block">Current Streak</span>
                          </div>
                          <div className="w-px h-10 bg-brand-navy/10" />
                          <div className="text-center">
                            <span className="text-3xl font-black text-brand-navy flex items-center justify-center gap-1">
                              {streakInfo.longestStreak} <span className="text-base font-normal text-brand-navy/50">days</span>
                            </span>
                            <span className="text-[9px] font-black uppercase tracking-widest text-brand-navy/40 mt-1 block">Longest Streak</span>
                          </div>
                        </div>

                        {/* Consistency progress */}
                        <div className="space-y-2">
                          <div className="flex justify-between items-end">
                            <span className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest">Weekly Consistency</span>
                            <span className="text-xs font-black text-brand-navy">{streakInfo.weeklyConsistency}%</span>
                          </div>
                          <div className="w-full bg-brand-navy/5 h-2.5 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 ${
                                streakInfo.weeklyConsistency >= 80 
                                  ? 'bg-green-500' 
                                  : streakInfo.weeklyConsistency >= 60 
                                    ? 'bg-blue-500' 
                                    : 'bg-brand-orange'
                              }`} 
                              style={{ width: `${streakInfo.weeklyConsistency}%` }} 
                            />
                          </div>
                        </div>

                        {/* Monthly Study Days */}
                        <div className="flex justify-between items-center text-xs font-bold text-brand-navy/70 pt-3 border-t border-brand-navy/5">
                          <span>Study Days This Month</span>
                          <span className="px-2.5 py-1 bg-bg-warm rounded-lg text-brand-navy font-extrabold border border-brand-navy/5">
                            {streakInfo.studyDaysThisMonth} day{streakInfo.studyDaysThisMonth === 1 ? '' : 's'}
                          </span>
                        </div>

                        {/* Next Milestone */}
                        {(() => {
                          const milestone = getNextMilestone(streakInfo.currentStreak);
                          if (!milestone.nextMilestone) return null;
                          return (
                            <div className="p-3 bg-brand-orange/5 border border-brand-orange/10 rounded-2xl flex items-center justify-between text-xs animate-fade-in">
                              <span className="text-brand-navy/60 font-semibold">Next Milestone:</span>
                              <span className="font-extrabold text-brand-orange">
                                {milestone.nextMilestone} Days ({milestone.daysRemaining} day{milestone.daysRemaining === 1 ? '' : 's'} left)
                              </span>
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    {/* Progress & Achievements Widget */}
                    {levelInfo && (
                      <div className="bg-white rounded-[32px] p-6 border border-brand-navy/5 shadow-premium space-y-6 animate-fade-in">
                        <div className="flex items-center gap-2">
                           <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center">
                             <Award className="w-5 h-5 text-indigo-600 animate-pulse" />
                           </div>
                           <h3 className="text-base font-bold text-brand-navy">Progress & Achievements</h3>
                        </div>

                        {/* Level Info */}
                        <div className="bg-bg-warm/50 rounded-2xl p-4 border border-brand-navy/5 flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-brand-navy text-white font-black text-xl flex items-center justify-center shadow-lg">
                            {levelInfo.currentLevel}
                          </div>
                          <div className="flex-1 space-y-1">
                            <div className="text-xs font-black text-brand-navy leading-none">Level {levelInfo.currentLevel}</div>
                            <div className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest leading-none">
                              {levelInfo.currentXP} / {levelInfo.nextLevelXP} XP
                            </div>
                            {/* XP Progress bar */}
                            <div className="w-full bg-brand-navy/5 h-2 rounded-full overflow-hidden mt-1">
                              <div 
                                className="h-full bg-indigo-600 rounded-full transition-all duration-500" 
                                style={{ width: `${levelInfo.progressPercent}%` }} 
                              />
                            </div>
                            <div className="text-[9px] font-semibold text-brand-navy/55 text-right mt-0.5">
                              {levelInfo.progressPercent}% to Next Level
                            </div>
                          </div>
                        </div>

                        {/* Recent Achievements */}
                        <div className="space-y-3">
                          <div className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest">Recent Achievements</div>
                          {recentAchievements.length === 0 ? (
                            <div className="p-4 bg-bg-warm/40 border border-brand-navy/5 rounded-2xl text-center text-xs font-bold text-brand-navy/40">
                              🏆 Complete study activities to unlock achievements!
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {recentAchievements.map(ach => {
                                // Category colors
                                const catColors: Record<string, string> = {
                                  mission: "bg-blue-50 text-blue-600 border border-blue-100",
                                  quiz: "bg-purple-50 text-purple-600 border border-purple-100",
                                  revision: "bg-green-50 text-green-600 border border-green-100",
                                  streak: "bg-orange-50 text-orange-600 border border-orange-100",
                                  level: "bg-pink-50 text-pink-600 border border-pink-100"
                                };
                                // Rarity colors
                                const rarityColors: Record<string, string> = {
                                  common: "bg-gray-50 text-gray-500 border border-gray-200",
                                  rare: "bg-cyan-50 text-cyan-600 border border-cyan-200",
                                  epic: "bg-fuchsia-50 text-fuchsia-600 border border-fuchsia-200",
                                  legendary: "bg-amber-50 text-amber-700 border border-amber-300 font-extrabold animate-pulse"
                                };

                                return (
                                  <div key={ach.id} className="p-3 bg-bg-warm/40 border border-brand-navy/5 rounded-2xl flex items-start gap-3 transition-colors hover:bg-bg-warm/60">
                                    <div className="text-xl mt-0.5">🏆</div>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center justify-between gap-1 flex-wrap">
                                        <h4 className="font-extrabold text-xs text-brand-navy truncate">{ach.title}</h4>
                                        <div className="flex gap-1">
                                          <span className={`text-[8px] font-black uppercase px-1 rounded-md ${catColors[ach.category]}`}>
                                            {ach.category}
                                          </span>
                                          <span className={`text-[8px] font-black uppercase px-1 rounded-md ${rarityColors[ach.rarity]}`}>
                                            {ach.rarity}
                                          </span>
                                        </div>
                                      </div>
                                      <p className="text-[10px] font-medium text-brand-navy/60 leading-normal mt-0.5 text-left">
                                        {ach.description}
                                      </p>
                                      {ach.unlockedAt && (
                                        <span className="text-[8px] text-brand-navy/35 font-bold block mt-1 text-left">
                                          Unlocked: {new Date(ach.unlockedAt).toLocaleDateString()}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    )}


                    {/* AptivonAI Coach Widget */}
                    <div className="bg-white rounded-[32px] p-6 border border-brand-navy/5 shadow-premium space-y-6 animate-fade-in">
                      <div className="flex items-center gap-2">
                         <div className="w-8 h-8 rounded-full bg-brand-orange/10 flex items-center justify-center">
                           <Sparkles className="w-4 h-4 text-brand-orange animate-pulse" />
                         </div>
                         <h3 className="text-base font-bold text-brand-navy">🤖 AptivonAI Coach</h3>
                      </div>

                      {overallMastery === null ? (
                        <div className="text-xs text-brand-navy/50 py-4 text-center font-bold">
                          Complete quizzes to unlock personalized coaching.
                        </div>
                      ) : (
                        <div className="space-y-6">
                          
                          {/* 1. Today's Focus */}
                          {dailyFocus && (
                            <div className="space-y-2">
                              <div className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest">Today's Focus</div>
                              <div className="p-4 rounded-2xl bg-bg-warm border border-brand-navy/5 space-y-2">
                                <div className="flex justify-between items-center">
                                  <span className="font-extrabold text-sm text-brand-navy">{dailyFocus.focusTopic}</span>
                                  <span className={"text-[9px] font-black uppercase px-2 py-0.5 rounded-md " + (
                                    dailyFocus.priority === 'high' 
                                      ? 'bg-red-50 text-red-600 border border-red-100' 
                                      : dailyFocus.priority === 'medium'
                                        ? 'bg-brand-peach text-brand-orange border border-brand-orange/10'
                                        : 'bg-green-50 text-green-600 border border-green-100'
                                  )}>
                                    {dailyFocus.priority.toUpperCase()}
                                  </span>
                                </div>
                                <div className="text-xs font-semibold text-brand-navy/60 leading-normal">
                                  <span className="font-bold">Reason:</span> {dailyFocus.reason}
                                </div>
                              </div>
                            </div>
                          )}

                          <hr className="border-brand-navy/5" />

                          {/* Today's Revision Focus */}
                          {todaysRevisions.length > 0 && (
                            <>
                              <div className="space-y-2 animate-fade-in">
                                <div className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest">Today's Revision Focus</div>
                                <div className="p-4 rounded-2xl bg-brand-peach/15 border border-brand-orange/15 space-y-2">
                                  <div className="text-xs font-semibold text-brand-navy/70 leading-relaxed">
                                    {(() => {
                                      const topics = todaysRevisions.map(item => item.topic);
                                      if (topics.length === 1) {
                                        return `Review ${topics[0]} before starting new lessons.`;
                                      }
                                      if (topics.length === 2) {
                                        return `Review ${topics[0]} and ${topics[1]} before starting new lessons.`;
                                      }
                                      const main = topics.slice(0, -1).join(', ');
                                      return `Review ${main}, and ${topics[topics.length - 1]} before starting new lessons.`;
                                    })()}
                                  </div>
                                </div>
                              </div>
                              <hr className="border-brand-navy/5" />
                            </>
                          )}

                          {/* Habit / Consistency Alert */}
                          {streakInfo && (() => {
                            let message = "";
                            const current = streakInfo.currentStreak;
                            
                            const todayStr = getTodayString();
                            const yesterdayStr = addDays(todayStr, -1);
                            const sessions = loadSessions();
                            const hasYesterday = sessions.some(s => s.date === yesterdayStr);
                            const hasToday = sessions.some(s => s.date === todayStr);

                            if (current >= 30) {
                              message = "Outstanding consistency. Your study habit is becoming automatic.";
                            } else if (current >= 7) {
                              message = `Great job maintaining a ${current}-day study streak.`;
                            } else if (sessions.length > 0 && !hasYesterday && !hasToday) {
                              message = "You missed a study session yesterday. Complete one mission today to rebuild momentum.";
                            } else if (current === 0) {
                              message = "Today is a great day to restart your learning habit.";
                            } else if (current === 1) {
                              message = "Great start. Consistency is built one day at a time.";
                            }

                            if (!message) return null;

                            return (
                              <>
                                <div className="space-y-2 animate-fade-in">
                                  <div className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest">Habit & Consistency</div>
                                  <div className="p-4 rounded-2xl bg-brand-orange/5 border border-brand-orange/10 text-xs font-semibold text-brand-navy/70 leading-relaxed flex items-start gap-2.5">
                                    <span className="text-brand-orange text-base mt-0.5">🔥</span>
                                    <span>{message}</span>
                                  </div>
                                </div>
                                <hr className="border-brand-navy/5" />
                              </>
                            );
                          })()}

                          {/* 2. Coach Message */}
                          <div className="space-y-2">
                            <div className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest">Coach Message</div>
                            <div className="space-y-1">
                              <h4 className="font-bold text-sm text-brand-navy">{coachMessage.title}</h4>
                              <p className="text-xs font-semibold text-brand-navy/65 leading-relaxed">
                                {coachMessage.message}
                              </p>
                            </div>
                          </div>

                          <hr className="border-brand-navy/5" />

                          {/* 3. Weekly Advice */}
                          {weeklyAdvice && (
                            <div className="space-y-2">
                              <div className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest">Weekly Advice</div>
                              <div className="p-4 rounded-2xl bg-brand-peach/30 border border-brand-orange/10 space-y-3">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <div className="text-[9px] font-black text-brand-navy/40 uppercase tracking-widest leading-none">Focus Area</div>
                                    <div className="font-extrabold text-sm text-brand-navy mt-1">{weeklyAdvice.focus}</div>
                                  </div>
                                  <div className="text-right">
                                    <div className="text-[9px] font-black text-brand-orange/60 uppercase tracking-widest leading-none">Expected Gain</div>
                                    <div className="font-black text-sm text-brand-orange mt-1">+{weeklyAdvice.expectedReadinessGain} Readiness</div>
                                  </div>
                                </div>
                                <div className="text-xs font-semibold text-brand-navy/70 leading-relaxed border-t border-brand-navy/5 pt-2">
                                  {weeklyAdvice.advice}
                                </div>
                                <div className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest flex items-center justify-between">
                                  <span>Recommended Sessions</span>
                                  <span className="text-brand-navy font-bold">{weeklyAdvice.sessions} sessions</span>
                                </div>
                              </div>
                            </div>
                          )}

                          <hr className="border-brand-navy/5" />

                          {/* 4. Coaching Insights List */}
                          {coachingInsights.length > 0 && (
                            <div className="space-y-2">
                              <div className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest">Coaching Insights</div>
                              <div className="space-y-2">
                                {coachingInsights.map((insight, i) => (
                                  <div key={i} className={"flex items-start gap-2.5 p-3 rounded-xl border text-xs font-semibold leading-relaxed " + (
                                    insight.type === 'warning'
                                      ? 'bg-red-50/40 border-red-100/55 text-brand-navy'
                                      : insight.type === 'success'
                                        ? 'bg-green-50/40 border-green-100/55 text-brand-navy'
                                        : 'bg-brand-peach/20 border-brand-orange/10 text-brand-navy'
                                  )}>
                                    {insight.type === 'warning' && <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />}
                                    {insight.type === 'success' && <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />}
                                    {insight.type === 'focus' && <TrendingUp className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />}
                                    <span>{insight.message}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <hr className="border-brand-navy/5" />

                          {/* 5. Motivation */}
                          <div className="text-center py-2.5 px-4 rounded-xl bg-bg-warm/50 border border-brand-navy/5 border-dashed">
                            <p className="text-xs italic font-semibold text-brand-navy/60 leading-relaxed">
                              "{motivationMessage}"
                            </p>
                          </div>

                        </div>
                      )}
                    </div>



                    {/* Subject Mastery List */}
                    <div className="bg-white rounded-[32px] p-6 border border-brand-navy/5 shadow-premium">
                       <h3 className="text-base font-bold text-brand-navy mb-6">Mastery Overview</h3>
                       <div className="space-y-4">
                          {masteryData.map((sub, i) => {
                            const hasData = sub.pct !== null;
                            return (
                              <div key={i} className="flex items-center gap-4">
                                 <div className="w-10 h-10 rounded-xl bg-bg-warm flex items-center justify-center shrink-0">
                                    <sub.icon className={`w-5 h-5 ${sub.color}`} />
                                 </div>
                                 <div className="flex-1">
                                    <div className="flex justify-between items-end mb-1">
                                       <div className="font-bold text-sm text-brand-navy">{sub.subject}</div>
                                       <div className="font-bold text-xs text-brand-navy/50">
                                          {hasData ? `${sub.pct}%` : "No Data Yet"}
                                       </div>
                                    </div>
                                    <div className="w-full bg-brand-navy/5 h-2 rounded-full overflow-hidden">
                                       <div 
                                         className="h-full rounded-full bg-brand-navy" 
                                         style={{ width: `${hasData ? sub.pct : 0}%` }} 
                                       />
                                    </div>
                                 </div>
                              </div>
                            );
                          })}
                       </div>
                    </div>

                    {/* Performance Insights Intelligence Widget */}
                    <div className="bg-white rounded-[32px] p-6 border border-brand-navy/5 shadow-premium space-y-6">
                       <h3 className="text-base font-bold text-brand-navy">Performance Insights</h3>
                       
                       {improvementPriorities.length === 0 && strongAreas.length === 0 ? (
                         <div className="text-xs text-brand-navy/50 py-4 text-center font-bold">
                           Complete quizzes to discover strengths and weaknesses.
                         </div>
                       ) : (
                         <div className="space-y-6">
                          {improvementPriorities.length > 0 && (
                             <div className="space-y-3">
                               <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-brand-orange">
                                 <AlertTriangle className="w-4 h-4 text-brand-orange" /> Today's Focus
                               </div>
                               <div className="space-y-2">
                                 {improvementPriorities.map((area, i) => (
                                   <div key={i} className="flex justify-between items-center bg-[#FAF9F5] px-4 py-2.5 rounded-xl border border-brand-navy/5">
                                     <span className="text-xs font-bold text-brand-navy">{area.topic}</span>
                                     <span className="text-xs font-bold text-brand-orange">{area.mastery}%</span>
                                   </div>
                                 ))}
                               </div>
                             </div>
                           )}
                           
                           {strongAreas.length > 0 && (
                             <div className="space-y-3">
                               <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-green-600">
                                 <CheckCircle2 className="w-4 h-4 text-green-600" /> Strengths
                               </div>
                               <div className="space-y-2">
                                 {strongAreas.map((area, i) => (
                                   <div key={i} className="flex justify-between items-center bg-[#FAF9F5] px-4 py-2.5 rounded-xl border border-brand-navy/5">
                                     <span className="text-xs font-bold text-brand-navy">{area.topic}</span>
                                     <span className="text-xs font-bold text-green-600">{area.mastery}%</span>
                                   </div>
                                 ))}
                               </div>
                             </div>
                           )}
                         </div>
                       )}
                    </div>

                    {/* Recommended Next Action Widget */}
                    <div className="bg-white rounded-[32px] p-6 border border-brand-navy/5 shadow-premium space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-bold text-brand-navy">Recommended Next Action</h3>
                        {nextActionRec && (
                          <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md ${
                            nextActionRec.priority === 'high' 
                              ? 'bg-red-50 text-red-600 border border-red-100' 
                              : nextActionRec.priority === 'medium'
                                ? 'bg-brand-peach text-brand-orange border border-brand-orange/10'
                                : 'bg-green-50 text-green-600 border border-green-100'
                          }`}>
                            {nextActionRec.priority} Priority
                          </span>
                        )}
                      </div>
                      
                      {!nextActionRec ? (
                        <div className="text-xs text-brand-navy/50 py-4 text-center font-bold">
                          Complete quizzes to receive personalized recommendations.
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="p-4 rounded-2xl bg-bg-warm border border-brand-navy/5 space-y-2">
                            <div className="flex justify-between items-start">
                              <span className="font-extrabold text-sm text-brand-navy">{nextActionRec.topic}</span>
                              <span className="text-xs font-black text-brand-navy/40">Mastery: {nextActionRec.mastery}%</span>
                            </div>
                            <p className="text-xs font-semibold text-brand-navy/60 leading-normal">
                              {nextActionRec.recommendedAction}
                            </p>
                          </div>
                          
                          <div className="flex justify-between items-center text-[10px] font-black text-brand-navy/40 uppercase tracking-widest px-1">
                            <span>Confidence: {nextActionRec.confidence}%</span>
                            {nextActionRec.lastRecommendedAt && (
                              <span>Checked: {new Date(nextActionRec.lastRecommendedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Recovery Plan Widget */}
                    {recoveryPlan && (
                      <div className="bg-white rounded-[32px] p-6 border border-brand-navy/5 shadow-premium space-y-4">
                        <h3 className="text-base font-bold text-brand-navy">Study Recovery Plan</h3>
                        <div className="p-4 rounded-2xl bg-brand-peach/30 border border-brand-orange/10 space-y-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-brand-orange/10 flex items-center justify-center">
                              <TrendingUp className="w-4 h-4 text-brand-orange" />
                            </div>
                            <div>
                              <div className="text-xs font-black text-brand-navy/40 uppercase tracking-widest leading-none">Focus Area</div>
                              <div className="font-extrabold text-sm text-brand-navy mt-1">{recoveryPlan.focusTopic}</div>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-brand-navy/5">
                            <div>
                              <div className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest">Sessions Needed</div>
                              <div className="text-lg font-black text-brand-navy mt-0.5">{recoveryPlan.sessions} Sessions</div>
                            </div>
                            <div>
                              <div className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest">Reason</div>
                              <div className="text-xs font-semibold text-brand-navy/60 mt-1 leading-normal">{recoveryPlan.reason}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Critical Risk Areas Widget */}
                    {criticalWeakAreas.length > 0 && (
                      <div className="bg-white rounded-[32px] p-6 border border-red-100 shadow-premium space-y-4">
                        <div className="flex items-center gap-2 text-red-600 font-bold">
                          <AlertTriangle className="w-5 h-5 animate-pulse text-red-600" />
                          <h3 className="text-base font-extrabold text-brand-navy">Critical Risk Areas</h3>
                        </div>
                        <p className="text-xs font-semibold text-brand-navy/60 leading-normal">
                          These topics are below 40% mastery and require immediate focus to reach passing standard.
                        </p>
                        <div className="space-y-2">
                          {criticalWeakAreas.map((area, i) => (
                            <div key={i} className="flex justify-between items-center bg-red-50/50 px-4 py-2.5 rounded-xl border border-red-100/50">
                              <span className="text-xs font-extrabold text-brand-navy">{area.topic}</span>
                              <span className="text-xs font-black text-red-600">{area.mastery}%</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                 </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: MY ROADMAP (Duolingo Style game path) */}
          {activeTab === 'roadmap' && (
            <motion.div
              key="roadmap"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-12"
            >
              <div className="text-center max-w-xl mx-auto space-y-3">
                <span className="text-brand-orange text-xs font-black uppercase tracking-widest">Visual study path</span>
                <h2 className="text-3xl md:text-4xl font-black text-brand-navy leading-none tracking-tight">{phase}</h2>
                <p className="text-sm text-brand-navy/50 font-semibold">Click on active checkpoints to start lessons. Master checkpoints to unlock new content areas.</p>
              </div>

              {/* Game Path Layout */}
              <div className="max-w-[400px] mx-auto py-12 relative flex flex-col items-center space-y-10">
                 <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-3 bg-brand-navy/5 rounded-full z-0" />
                 {adjustedRoadmapNodes.map((node, i) => {
                    const isCompleted = node.status === 'completed';
                    const isActive = node.status === 'current';
                    const isRecovery = node.isRecovery === true;
                    
                    const getSubjectIcon = (subjectName: string) => {
                      if (isRecovery) return AlertCircle;
                      const norm = (subjectName || '').toLowerCase();
                      if (norm.includes('math')) return Calculator;
                      if (norm.includes('reading') || norm.includes('language')) return BookOpen;
                      if (norm.includes('science')) return Microscope;
                      return Globe; // Social Studies
                    };
                    const IconComponent = getSubjectIcon(node.subject);
                    
                    const offsetStyles = [
                      '-translate-x-6',
                      'translate-x-6',
                      '-translate-x-4',
                      'translate-x-8',
                      'translate-x-0'
                    ];
                    const styleIdx = i % offsetStyles.length;
                    
                    let bgStyle = 'bg-brand-navy/10 text-brand-navy/30 cursor-not-allowed';
                    if (isCompleted) {
                      bgStyle = 'bg-green-500 text-white shadow-green-500/25';
                    } else if (isActive) {
                      if (isRecovery) {
                        bgStyle = 'bg-amber-500 text-white shadow-amber-500/30 animate-pulse ring-4 ring-amber-500/10';
                      } else {
                        bgStyle = 'bg-brand-orange text-white shadow-brand-orange/30 animate-pulse ring-4 ring-brand-orange/10';
                      }
                    } else if (isRecovery) {
                      bgStyle = 'bg-amber-100 text-amber-600/40 border border-amber-200/30 cursor-not-allowed';
                    }
                    
                    return (
                      <div key={`${node.id || node.position}_${i}`} className={`relative z-10 flex flex-col items-center transform ${offsetStyles[styleIdx]}`}>
                        <div 
                          onClick={() => {
                            if (isActive) {
                              handleStartMission(node);
                            }
                          }}
                          className={`w-20 h-20 rounded-full flex items-center justify-center border-4 border-white cursor-pointer transition-all shadow-lg hover:scale-105 ${bgStyle}`}
                        >
                          <IconComponent className="w-8 h-8" />
                          
                          {isActive && (
                            <div className={`absolute -top-10 text-white text-[9px] font-black uppercase px-2.5 py-1 rounded-xl shadow-lg whitespace-nowrap animate-bounce ${
                              isRecovery ? 'bg-amber-600 shadow-amber-600/20' : 'bg-brand-navy'
                            }`}>
                              {isRecovery ? '⚠ Recovery Session' : 'Study Now'}
                              <div className={`absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent ${
                                isRecovery ? 'border-t-amber-600' : 'border-t-brand-navy'
                              }`} />
                            </div>
                          )}
                        </div>
                        <div className="mt-2 text-center">
                          <div className="text-xs font-black text-brand-navy leading-tight">
                            {isRecovery && <span className="text-amber-600 font-extrabold mr-1">[Recovery]</span>}
                            {node.topic}
                          </div>
                          <div className={`text-[9px] font-black uppercase tracking-widest mt-0.5 ${
                             isRecovery && isActive ? 'text-amber-600' : 'text-brand-navy/40'
                          }`}>
                            {isCompleted ? "Mastered" : isActive ? (isRecovery ? "⚠ Recovery" : "Next Up") : "Locked"}
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </motion.div>
          )}

          {/* TAB: STUDY PLANNER */}
          {activeTab === 'planner' && (
            <motion.div
              key="planner"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8"
            >
              <div className="text-center max-w-xl mx-auto space-y-3">
                <span className="text-brand-orange text-xs font-black uppercase tracking-widest">Personal Study Manager</span>
                <h2 className="text-3xl md:text-4xl font-black text-brand-navy leading-none tracking-tight">📅 Study Planner</h2>
                <p className="text-sm text-brand-navy/50 font-semibold">Your daily workload and countdown are tailored automatically to guarantee exam readiness.</p>
              </div>

              {/* Target Exam Date Picker */}
              <div className="flex flex-col sm:flex-row justify-between items-center bg-white rounded-3xl p-6 border border-brand-navy/5 shadow-sm gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-navy/5 flex items-center justify-center text-brand-navy/60">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-brand-navy">Target Exam Date</h4>
                    <p className="text-[10px] font-semibold text-brand-navy/55">Adjust your date to automatically adapt workloads.</p>
                  </div>
                </div>
                <input
                  type="date"
                  value={targetExamDate}
                  onChange={(e) => {
                    const newDate = e.target.value;
                    if (newDate) {
                      setTargetExamDate(newDate);
                      saveExamDate(newDate);
                    }
                  }}
                  className="px-4 py-2 border border-brand-navy/10 rounded-xl text-xs font-bold text-brand-navy focus:outline-none focus:border-brand-navy cursor-pointer bg-bg-warm/30"
                />
              </div>

              {/* Upper Stats: Countdown, Study Load, Confidence */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Countdown Card */}
                <div className="bg-white rounded-[32px] p-6 border border-brand-navy/5 shadow-sm flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-brand-orange/5 blur-[25px] rounded-full" />
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest">Exam Countdown</span>
                      <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-md ${
                        studyPlan.examCountdown.paceAssessment === 'On Track'
                          ? 'bg-green-50 text-green-600 border border-green-100'
                          : studyPlan.examCountdown.paceAssessment === 'Behind'
                            ? 'bg-red-50 text-red-600 border border-red-100 animate-pulse'
                            : 'bg-amber-50 text-amber-600 border border-amber-100'
                      }`}>
                        {studyPlan.examCountdown.paceAssessment}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="text-4xl font-black text-brand-navy">{studyPlan.examCountdown.daysRemaining} Days</div>
                      <p className="text-[10px] text-brand-navy/40 font-mono">Until your exam on {new Date(targetExamDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="pt-4 border-t border-brand-navy/5 flex justify-between items-center text-xs font-bold text-brand-navy/70 mt-4">
                    <div>
                      <span className="text-brand-navy/40 text-[8px] uppercase block">Recommended</span>
                      <span>{studyPlan.examCountdown.recommendedDailyMinutes} mins/day</span>
                    </div>
                    <div className="w-px bg-brand-navy/10 h-6" />
                    <div>
                      <span className="text-brand-navy/40 text-[8px] uppercase block">Current Speed</span>
                      <span>{studyPlan.examCountdown.currentDailyMinutes} mins/day</span>
                    </div>
                  </div>
                </div>

                {/* Study Load Card */}
                <div className="bg-white rounded-[32px] p-6 border border-brand-navy/5 shadow-sm flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/5 blur-[25px] rounded-full" />
                  <div className="space-y-4">
                    <span className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest block">Study Load Profile</span>
                    <div className="flex items-center gap-3">
                      <div className="relative w-16 h-16 flex items-center justify-center rounded-full bg-indigo-50 border-4 border-indigo-100 text-indigo-600 font-black text-lg">
                        {studyPlan.studyLoadScore}
                      </div>
                      <div>
                        <div className="text-xl font-black text-brand-navy">{studyPlan.studyLoadLabel}</div>
                        <p className="text-[10px] font-semibold text-brand-navy/55 leading-tight mt-0.5">Calculated from proximity, weak areas, and active recovery targets.</p>
                      </div>
                    </div>
                  </div>
                  {studyPlan.burnoutProtected && (
                    <div className="mt-4 p-2 bg-green-50 border border-green-100 rounded-xl flex items-center gap-2 text-[10px] font-bold text-green-700">
                      <Sparkles className="w-3.5 h-3.5 text-green-600 shrink-0" />
                      <span>Burnout Shield Active! Workload reduced.</span>
                    </div>
                  )}
                </div>

                {/* Planner Confidence Card */}
                <div className="bg-white rounded-[32px] p-6 border border-brand-navy/5 shadow-sm flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-16 h-16 bg-green-500/5 blur-[25px] rounded-full" />
                  <div className="space-y-4">
                    <span className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest block">Planner Confidence</span>
                    <div className="flex items-center gap-3">
                      <div className="relative w-16 h-16 flex items-center justify-center rounded-full bg-green-50 border-4 border-green-100 text-green-600 font-black text-lg">
                        {studyPlan.plannerConfidence}%
                      </div>
                      <div>
                        <div className="text-xl font-black text-brand-navy">Highly Adaptive</div>
                        <p className="text-[10px] font-semibold text-brand-navy/55 leading-tight mt-0.5">Increases as you take more quizzes, retests, and mastery records.</p>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 text-[9px] font-bold text-brand-navy/40 flex items-center gap-1 border-t border-brand-navy/5 mt-4">
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                    Based on {Object.keys(loadMasteryRecords()).length} topic data points.
                  </div>
                </div>

              </div>

              {/* Catch-Up Banner */}
              {studyPlan.catchUpPlan && (
                <div className={`p-5 rounded-3xl border flex items-center gap-4 flex-wrap md:flex-nowrap ${
                  studyPlan.catchUpPlan.urgency === 'critical'
                    ? 'bg-red-50 border-red-100 text-red-800'
                    : 'bg-amber-50 border-amber-100 text-amber-800'
                }`}>
                  <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shrink-0 shadow-sm">
                    <AlertTriangle className={`w-6 h-6 ${
                      studyPlan.catchUpPlan.urgency === 'critical' ? 'text-red-600' : 'text-amber-600'
                    }`} />
                  </div>
                  <div className="space-y-1 min-w-0 flex-1">
                    <h4 className="text-sm font-black uppercase tracking-wider">{studyPlan.catchUpPlan.title}</h4>
                    <p className="text-xs font-semibold opacity-75">{studyPlan.catchUpPlan.description}</p>
                    <p className="text-[10px] font-bold mt-1">Recommended: {studyPlan.catchUpPlan.recommendedAction}</p>
                  </div>
                </div>
              )}

              {/* Today's & Tomorrow's Side-By-Side Plan Panels */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Today's Workload Panel */}
                <div className="bg-white rounded-[36px] p-6 md:p-8 border border-brand-navy/5 shadow-sm space-y-6">
                  <div className="flex items-center justify-between pb-3 border-b border-brand-navy/5">
                    <div>
                      <h3 className="text-xl font-black text-brand-navy">Today's Focus</h3>
                      <p className="text-[10px] text-brand-navy/40 font-semibold mt-0.5">Complete to maintain streak and advance roadmap.</p>
                    </div>
                    <span className="text-[10px] font-black text-brand-navy/40 bg-brand-navy/5 px-3 py-1 rounded-full uppercase tracking-wider">
                      {Math.max(0, studyPlan.examCountdown.currentDailyMinutes)} mins estimated
                    </span>
                  </div>

                  <div className="space-y-6">
                    {/* MUST DO */}
                    {studyPlan.today.mustDo.length > 0 && (
                      <div className="space-y-3">
                        <span className="text-[9px] font-black text-red-600 uppercase tracking-widest block bg-red-50 border border-red-100/50 w-max px-2.5 py-0.5 rounded-md">MUST DO</span>
                        <div className="space-y-2">
                          {studyPlan.today.mustDo.map((task) => (
                            <div 
                              key={task.id} 
                              onClick={() => setCompletedTasks(prev => ({ ...prev, [task.id]: !prev[task.id] }))}
                              className={`p-4 rounded-2xl border transition-all cursor-pointer flex gap-3 items-start ${
                                completedTasks[task.id] 
                                  ? 'bg-green-50/40 border-green-200 text-green-800 line-through opacity-70' 
                                  : 'bg-white border-brand-navy/5 hover:border-brand-navy/15 text-brand-navy'
                              }`}
                            >
                              <input 
                                type="checkbox" 
                                checked={!!completedTasks[task.id]} 
                                onChange={() => {}} 
                                className="mt-1 cursor-pointer"
                              />
                              <div className="space-y-1 min-w-0 flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs font-black truncate">{task.topic}</span>
                                  <span className="text-[8px] font-black uppercase px-1.5 py-0.2 bg-brand-navy/5 text-brand-navy/40 rounded-md">({task.subject})</span>
                                </div>
                                <p className={`text-[10px] font-semibold leading-relaxed ${completedTasks[task.id] ? 'text-green-700/60' : 'text-brand-navy/55'}`}>
                                  {task.reason}
                                </p>
                              </div>
                              <span className="text-[10px] font-black shrink-0 text-brand-navy/40">{task.durationMinutes}m</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* SHOULD DO */}
                    {studyPlan.today.shouldDo.length > 0 && (
                      <div className="space-y-3">
                        <span className="text-[9px] font-black text-brand-orange uppercase tracking-widest block bg-brand-peach border border-brand-orange/15 w-max px-2.5 py-0.5 rounded-md">SHOULD DO</span>
                        <div className="space-y-2">
                          {studyPlan.today.shouldDo.map((task) => (
                            <div 
                              key={task.id} 
                              onClick={() => setCompletedTasks(prev => ({ ...prev, [task.id]: !prev[task.id] }))}
                              className={`p-4 rounded-2xl border transition-all cursor-pointer flex gap-3 items-start ${
                                completedTasks[task.id] 
                                  ? 'bg-green-50/40 border-green-200 text-green-800 line-through opacity-70' 
                                  : 'bg-white border-brand-navy/5 hover:border-brand-navy/15 text-brand-navy'
                              }`}
                            >
                              <input 
                                type="checkbox" 
                                checked={!!completedTasks[task.id]} 
                                onChange={() => {}} 
                                className="mt-1 cursor-pointer"
                              />
                              <div className="space-y-1 min-w-0 flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs font-black truncate">{task.topic}</span>
                                  <span className="text-[8px] font-black uppercase px-1.5 py-0.2 bg-brand-navy/5 text-brand-navy/40 rounded-md">({task.subject})</span>
                                </div>
                                <p className={`text-[10px] font-semibold leading-relaxed ${completedTasks[task.id] ? 'text-green-700/60' : 'text-brand-navy/55'}`}>
                                  {task.reason}
                                </p>
                              </div>
                              <span className="text-[10px] font-black shrink-0 text-brand-navy/40">{task.durationMinutes}m</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* BONUS TASKS */}
                    {studyPlan.today.bonusTasks.length > 0 && (
                      <div className="space-y-3">
                        <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest block bg-indigo-50 border border-indigo-100 w-max px-2.5 py-0.5 rounded-md">BONUS</span>
                        <div className="space-y-2">
                          {studyPlan.today.bonusTasks.map((task) => (
                            <div 
                              key={task.id} 
                              onClick={() => setCompletedTasks(prev => ({ ...prev, [task.id]: !prev[task.id] }))}
                              className={`p-4 rounded-2xl border border-dashed transition-all cursor-pointer flex gap-3 items-start ${
                                completedTasks[task.id] 
                                  ? 'bg-green-50/40 border-green-200 text-green-800 line-through opacity-70' 
                                  : 'bg-white border-brand-navy/10 hover:border-indigo-600/30 hover:bg-indigo-50/5 text-brand-navy'
                              }`}
                            >
                              <input 
                                type="checkbox" 
                                checked={!!completedTasks[task.id]} 
                                onChange={() => {}} 
                                className="mt-1 cursor-pointer"
                              />
                              <div className="space-y-1 min-w-0 flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs font-black truncate">{task.topic}</span>
                                  <span className="text-[8px] font-black uppercase px-1.5 py-0.2 bg-brand-navy/5 text-brand-navy/40 rounded-md">({task.subject})</span>
                                </div>
                                <p className={`text-[10px] font-semibold leading-relaxed ${completedTasks[task.id] ? 'text-green-700/60' : 'text-brand-navy/55'}`}>
                                  {task.reason}
                                </p>
                              </div>
                              <span className="text-[10px] font-black shrink-0 text-brand-navy/40">{task.durationMinutes}m</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tomorrow's Workload Panel */}
                <div className="bg-white rounded-[36px] p-6 md:p-8 border border-brand-navy/5 shadow-sm space-y-6">
                  <div className="flex items-center justify-between pb-3 border-b border-brand-navy/5">
                    <div>
                      <h3 className="text-xl font-black text-brand-navy">Tomorrow's Focus</h3>
                      <p className="text-[10px] text-brand-navy/40 font-semibold mt-0.5">Preview of tomorrow's study milestones.</p>
                    </div>
                    <span className="text-[10px] font-black text-brand-navy/40 bg-brand-navy/5 px-3 py-1 rounded-full uppercase tracking-wider">
                      Forecast
                    </span>
                  </div>

                  <div className="space-y-6">
                    {/* MUST DO */}
                    {studyPlan.tomorrow.mustDo.length > 0 && (
                      <div className="space-y-3">
                        <span className="text-[9px] font-black text-red-600/60 uppercase tracking-widest block bg-red-50/50 border border-red-100/30 w-max px-2.5 py-0.5 rounded-md">MUST DO</span>
                        <div className="space-y-2 opacity-80">
                          {studyPlan.tomorrow.mustDo.map((task) => (
                            <div key={task.id} className="p-4 rounded-2xl border border-brand-navy/5 bg-white text-brand-navy flex gap-3 items-start">
                              <Clock className="w-4 h-4 text-brand-navy/40 mt-0.5" />
                              <div className="space-y-1 min-w-0 flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs font-black truncate">{task.topic}</span>
                                  <span className="text-[8px] font-black uppercase px-1.5 py-0.2 bg-brand-navy/5 text-brand-navy/40 rounded-md">({task.subject})</span>
                                </div>
                                <p className="text-[10px] font-semibold text-brand-navy/55 leading-relaxed">{task.reason}</p>
                              </div>
                              <span className="text-[10px] font-black shrink-0 text-brand-navy/40">{task.durationMinutes}m</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* SHOULD DO */}
                    {studyPlan.tomorrow.shouldDo.length > 0 && (
                      <div className="space-y-3">
                        <span className="text-[9px] font-black text-brand-orange/60 uppercase tracking-widest block bg-brand-peach/50 border border-brand-orange/10 w-max px-2.5 py-0.5 rounded-md">SHOULD DO</span>
                        <div className="space-y-2 opacity-80">
                          {studyPlan.tomorrow.shouldDo.map((task) => (
                            <div key={task.id} className="p-4 rounded-2xl border border-brand-navy/5 bg-white text-brand-navy flex gap-3 items-start">
                              <Clock className="w-4 h-4 text-brand-navy/40 mt-0.5" />
                              <div className="space-y-1 min-w-0 flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs font-black truncate">{task.topic}</span>
                                  <span className="text-[8px] font-black uppercase px-1.5 py-0.2 bg-brand-navy/5 text-brand-navy/40 rounded-md">({task.subject})</span>
                                </div>
                                <p className="text-[10px] font-semibold text-brand-navy/55 leading-relaxed">{task.reason}</p>
                              </div>
                              <span className="text-[10px] font-black shrink-0 text-brand-navy/40">{task.durationMinutes}m</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* BONUS TASKS */}
                    {studyPlan.tomorrow.bonusTasks.length > 0 && (
                      <div className="space-y-3">
                        <span className="text-[9px] font-black text-indigo-600/60 uppercase tracking-widest block bg-indigo-50/50 border border-indigo-100/30 w-max px-2.5 py-0.5 rounded-md">BONUS</span>
                        <div className="space-y-2 opacity-85">
                          {studyPlan.tomorrow.bonusTasks.map((task) => (
                            <div key={task.id} className="p-4 rounded-2xl border border-dashed border-brand-navy/10 bg-white text-brand-navy flex gap-3 items-start">
                              <Clock className="w-4 h-4 text-brand-navy/40 mt-0.5" />
                              <div className="space-y-1 min-w-0 flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs font-black truncate">{task.topic}</span>
                                  <span className="text-[8px] font-black uppercase px-1.5 py-0.2 bg-brand-navy/5 text-brand-navy/40 rounded-md">({task.subject})</span>
                                </div>
                                <p className="text-[10px] font-semibold text-brand-navy/55 leading-relaxed">{task.reason}</p>
                              </div>
                              <span className="text-[10px] font-black shrink-0 text-brand-navy/40">{task.durationMinutes}m</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Weekly Calendar Schedule */}
              <div className="bg-white rounded-[36px] p-6 md:p-8 border border-brand-navy/5 shadow-sm space-y-6">
                <div className="pb-3 border-b border-brand-navy/5">
                  <h3 className="text-xl font-black text-brand-navy">Weekly Schedule</h3>
                  <p className="text-[10px] text-brand-navy/40 font-semibold mt-0.5">Visual representation of focal subjects over the next 7 days.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                  {studyPlan.weeklyPlan.map((dayPlan, i) => {
                    const isMath = dayPlan.subject.toLowerCase() === 'math';
                    const isReading = dayPlan.subject.toLowerCase().includes('reading') || dayPlan.subject.toLowerCase().includes('language');
                    const isScience = dayPlan.subject.toLowerCase() === 'science';
                    
                    let bgCol = 'bg-amber-50/50 border-amber-100 text-amber-900';
                    let badgeCol = 'bg-amber-100 text-amber-700';
                    if (isMath) {
                      bgCol = 'bg-blue-50/50 border-blue-100 text-blue-900';
                      badgeCol = 'bg-blue-100 text-blue-700';
                    } else if (isReading) {
                      bgCol = 'bg-purple-50/50 border-purple-100 text-purple-900';
                      badgeCol = 'bg-purple-100 text-purple-700';
                    } else if (isScience) {
                      bgCol = 'bg-green-50/50 border-green-100 text-green-900';
                      badgeCol = 'bg-green-100 text-green-700';
                    }

                    return (
                      <div key={i} className={`p-4 rounded-2xl border text-center flex flex-col justify-between min-h-[140px] ${bgCol}`}>
                        <div className="space-y-1">
                          <span className="text-[10px] font-black uppercase opacity-55">{dayPlan.day}</span>
                          <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full block mx-auto w-max ${badgeCol}`}>
                            {dayPlan.subject}
                          </span>
                        </div>
                        <div className="py-2 text-[11px] font-extrabold truncate" title={dayPlan.topic}>
                          {dayPlan.topic}
                        </div>
                        <span className="text-[9px] font-black opacity-40">{dayPlan.durationMinutes}m session</span>
                      </div>
                    );
                  })}
                </div>
              </div>

            </motion.div>
          )}

          {/* TAB 3: PRACTICE EXAMS */}
          {activeTab === 'practice' && (
            <motion.div
              key="practice"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-10"
            >
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-brand-navy tracking-tight">Full Mock Exams</h2>
                <p className="text-sm text-brand-navy/50 font-semibold">Simulate the official testing room. We recommend testing once a week to monitor readiness.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { title: "Mathematical Reasoning Mock", time: "115 mins", q: 38, xp: 500, label: "Math", icon: Calculator, pro: false },
                  { title: "Reasoning Thru Language Arts", time: "150 mins", q: 45, xp: 500, label: "Reading", icon: BookOpen, pro: true },
                  { title: "Science Foundations Simulator", time: "90 mins", q: 35, xp: 400, label: "Science", icon: Microscope, pro: true },
                  { title: "Social Studies Practice Exam", time: "70 mins", q: 32, xp: 300, label: "Social", icon: Globe, pro: false },
                ].map((exam, i) => (
                  <div key={i} className="p-8 rounded-3xl bg-white border border-brand-navy/5 shadow-sm hover:shadow-premium transition-all flex flex-col justify-between group">
                    <div>
                      <div className="flex justify-between items-start mb-6">
                        <div className="w-12 h-12 rounded-xl bg-brand-navy/5 flex items-center justify-center text-brand-navy">
                          <exam.icon className="w-6 h-6" />
                        </div>
                        {exam.pro ? (
                          <span className="bg-brand-peach text-brand-orange text-[9px] font-black px-2 py-1 rounded-md uppercase tracking-wider">PRO EXAM</span>
                        ) : (
                          <span className="bg-green-50 text-green-700 text-[9px] font-black px-2 py-1 rounded-md uppercase tracking-wider">FREE TRIAL</span>
                        )}
                      </div>
                      <h3 className="font-extrabold text-xl leading-tight mb-2">{exam.title}</h3>
                      <div className="flex items-center gap-3 text-xs font-semibold text-brand-navy/40 mb-6">
                        <span>{exam.time}</span>
                        <span>•</span>
                        <span>{exam.q} Questions</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-brand-navy/5">
                      <span className="text-xs font-black text-brand-orange">+{exam.xp} XP</span>
                      <button 
                        onClick={() => {
                          const mockQuestions = subjectQuizzes[exam.label.toLowerCase()] || subjectQuizzes.math;
                          setQuizQuestionIndex(0);
                          setQuizSelectedOption(null);
                          setQuizAnswered(false);
                          setQuizScore(0);
                          setQuizFinished(false);
                          setQuestionStartTime(Date.now());
                          setActiveQuiz({
                            title: exam.title,
                            questions: mockQuestions
                          });
                        }}
                        className="flex items-center gap-1.5 text-xs font-black text-brand-navy group-hover:text-brand-orange cursor-pointer transition-colors"
                      >
                        Start Exam <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* TAB: EXAM SIMULATOR */}
          {activeTab === 'simulator' && (
            <motion.div
              key="simulator"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-10"
            >
              {simActive ? (
                /* ACTIVE TIMED EXAM VIEW */
                <div className="bg-white rounded-[32px] p-6 md:p-10 border border-brand-navy/5 shadow-premium space-y-8 animate-fade-in text-left">
                  {/* Exam Header */}
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-brand-navy/5">
                    <div>
                      <h2 className="text-2xl font-black text-brand-navy">GED Full Simulation Mock</h2>
                      <div className="flex items-center gap-2 text-xs font-semibold text-brand-navy/55 mt-1">
                        <span className="capitalize px-2 py-0.5 bg-brand-navy/5 rounded text-brand-navy font-bold">{simDifficulty} Mode</span>
                        <span>•</span>
                        <span>40 Questions total</span>
                      </div>
                    </div>
                    
                    {/* Timer Dial */}
                    <div className="flex items-center gap-3 px-6 py-3 bg-red-50 text-red-600 rounded-2xl border border-red-100 font-extrabold shadow-sm animate-pulse">
                      <Clock className="w-5 h-5 text-red-500" />
                      <span className="text-xl font-mono">
                        {(() => {
                          const mins = Math.floor(simTimeRemaining / 60);
                          const secs = simTimeRemaining % 60;
                          return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
                        })()}
                      </span>
                    </div>
                  </div>

                  {/* Question Navigator Grid */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest block">Question Navigator</span>
                    <div className="flex flex-wrap gap-2">
                      {simQuestions.map((q, idx) => {
                        const isAnswered = simAnswers[q.id] !== undefined;
                        const isActive = simCurrentIndex === idx;
                        return (
                          <button
                            key={q.id}
                            onClick={() => setSimCurrentIndex(idx)}
                            className={`w-9 h-9 rounded-xl font-bold text-xs transition-all flex items-center justify-center cursor-pointer ${
                              isActive
                                ? 'bg-brand-navy text-white shadow-md scale-105'
                                : isAnswered
                                  ? 'bg-indigo-50 text-indigo-600 border border-indigo-100 font-extrabold'
                                  : 'bg-bg-warm/60 hover:bg-bg-warm text-brand-navy/50 border border-transparent'
                            }`}
                          >
                            {idx + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Question Area */}
                  {simQuestions[simCurrentIndex] && (() => {
                    const currentQ = simQuestions[simCurrentIndex];
                    let subjectLabel = "Mathematical Reasoning";
                    let subjectColor = "bg-blue-50 text-blue-600 border border-blue-100";
                    if (currentQ.id.startsWith("read_")) {
                      subjectLabel = "Reasoning Through Language Arts";
                      subjectColor = "bg-purple-50 text-purple-600 border border-purple-100";
                    } else if (currentQ.id.startsWith("sci_")) {
                      subjectLabel = "Science Foundations";
                      subjectColor = "bg-green-50 text-green-600 border border-green-100";
                    } else if (currentQ.id.startsWith("soc_")) {
                      subjectLabel = "Social Studies";
                      subjectColor = "bg-orange-50 text-orange-600 border border-orange-100";
                    }

                    return (
                      <div className="space-y-6">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-[9px] font-black uppercase px-2.5 py-0.5 rounded-md ${subjectColor}`}>
                            {subjectLabel}
                          </span>
                          <span className="text-xs font-bold text-brand-navy/40">
                            Question {simCurrentIndex + 1} of 40
                          </span>
                        </div>

                        <div className="p-6 rounded-3xl bg-bg-warm/30 border border-brand-navy/5">
                          <p className="text-lg font-bold leading-relaxed text-brand-navy text-left">{currentQ.question}</p>
                        </div>

                        {/* Options */}
                        <div className="grid grid-cols-1 gap-3">
                          {currentQ.options.map((opt: string) => {
                            const isSelected = simAnswers[currentQ.id] === opt;
                            return (
                              <button
                                key={opt}
                                onClick={() => {
                                  setSimAnswers(prev => ({
                                    ...prev,
                                    [currentQ.id]: opt
                                  }));
                                }}
                                className={`p-5 rounded-2xl border text-left font-bold text-sm transition-all flex items-center justify-between cursor-pointer group ${
                                  isSelected
                                    ? 'bg-brand-navy border-brand-navy text-white shadow-md'
                                    : 'bg-white border-brand-navy/5 hover:border-brand-navy/20 text-brand-navy/85 hover:bg-bg-warm/25'
                                }`}
                              >
                                <span>{opt}</span>
                                <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                                  isSelected
                                    ? 'border-white bg-white text-brand-navy'
                                    : 'border-brand-navy/15 group-hover:border-brand-navy/30 bg-transparent'
                                }`}>
                                  {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-brand-navy" />}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Navigation Footer */}
                  <div className="flex items-center justify-between pt-6 border-t border-brand-navy/5 flex-wrap gap-4">
                    <button
                      onClick={() => setSimCurrentIndex(prev => Math.max(0, prev - 1))}
                      disabled={simCurrentIndex === 0}
                      className="px-6 py-3 border border-brand-navy/10 rounded-full font-bold text-sm text-brand-navy/60 hover:text-brand-navy hover:border-brand-navy/25 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
                    >
                      Previous
                    </button>

                    <div className="flex items-center gap-4">
                      {simCurrentIndex < 39 ? (
                        <button
                          onClick={() => setSimCurrentIndex(prev => Math.min(39, prev + 1))}
                          className="px-8 py-3.5 bg-brand-navy text-white rounded-full font-extrabold text-sm hover:bg-brand-navy/95 transition-all shadow-md shadow-brand-navy/15 cursor-pointer"
                        >
                          Next Question
                        </button>
                      ) : (
                        <button
                          onClick={handleManualSubmit}
                          className="px-10 py-3.5 bg-green-600 text-white rounded-full font-black text-sm hover:bg-green-700 transition-all shadow-lg shadow-green-600/10 cursor-pointer"
                        >
                          Submit Simulation
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : simFinished && simReport ? (
                /* PREMIUM REPORT CARD SCREEN */
                <div className="bg-white rounded-[32px] p-6 md:p-10 border border-brand-navy/5 shadow-premium space-y-10 animate-fade-in relative overflow-hidden text-left">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/40 blur-[40px] rounded-full pointer-events-none" />
                  
                  {/* Status Banner */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-brand-navy/5">
                    <div>
                      <span className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest block">EXAM SIMULATION REPORT</span>
                      <h2 className="text-3xl font-black text-brand-navy mt-1">Official Mock Outcome</h2>
                      <p className="text-xs font-semibold text-brand-navy/55 mt-1">Completed on {new Date(simReport.completedAt!).toLocaleString()}</p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="text-3xl font-black text-brand-navy block leading-none">{simReport.score}</span>
                        <span className="text-[9px] font-black text-brand-navy/40 uppercase tracking-wider mt-1 block">GED Score Scale</span>
                      </div>
                      <div className={`px-6 py-3 rounded-2xl font-black text-lg shadow-sm border ${
                        simReport.passed
                          ? 'bg-green-50 text-green-700 border-green-100'
                          : 'bg-red-50 text-red-600 border-red-100'
                      }`}>
                        {simReport.passed ? 'PASS ✅' : 'FAIL ❌'}
                      </div>
                    </div>
                  </div>

                  {/* Summary Metric Badges */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-bg-warm/30 rounded-2xl p-4 border border-brand-navy/5 text-center">
                      <span className="text-2xl font-black text-brand-navy block">{simReport.percentage}%</span>
                      <span className="text-[9px] font-black uppercase tracking-wider text-brand-navy/40 mt-1 block">Accuracy</span>
                    </div>
                    <div className="bg-bg-warm/30 rounded-2xl p-4 border border-brand-navy/5 text-center">
                      <span className="text-2xl font-black text-brand-navy block">{simReport.durationMinutes} min</span>
                      <span className="text-[9px] font-black uppercase tracking-wider text-brand-navy/40 mt-1 block">Duration Taken</span>
                    </div>
                    <div className="bg-bg-warm/30 rounded-2xl p-4 border border-brand-navy/5 text-center">
                      <span className="text-2xl font-black text-brand-orange block">{simReport.passProbabilityAtStart}%</span>
                      <span className="text-[9px] font-black uppercase tracking-wider text-brand-navy/40 mt-1 block">Pass Prob at Start</span>
                    </div>
                    <div className="bg-bg-warm/30 rounded-2xl p-4 border border-brand-navy/5 text-center">
                      <span className="text-2xl font-black text-indigo-600 block">{simReport.accuracyPercentage}%</span>
                      <span className="text-[9px] font-black uppercase tracking-wider text-brand-navy/40 mt-1 block">Prediction Accuracy</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Subject Breakdown Card */}
                    <div className="lg:col-span-2 bg-bg-warm/10 border border-brand-navy/5 rounded-[28px] p-6 space-y-6">
                      <h3 className="text-base font-extrabold text-brand-navy">Subject Breakdown</h3>
                      <div className="space-y-4">
                        {[
                          { name: "Mathematical Reasoning", score: simReport.subjectBreakdown.math, color: "bg-blue-500" },
                          { name: "Reasoning Thru Language Arts", score: simReport.subjectBreakdown.reading, color: "bg-purple-500" },
                          { name: "Science Foundations", score: simReport.subjectBreakdown.science, color: "bg-green-500" },
                          { name: "Social Studies", score: simReport.subjectBreakdown.social, color: "bg-orange-500" }
                        ].map(sub => (
                          <div key={sub.name} className="space-y-1.5">
                            <div className="flex justify-between items-end text-xs font-bold">
                              <span className="text-brand-navy/85">{sub.name}</span>
                              <span className="text-brand-navy">{sub.score}%</span>
                            </div>
                            <div className="w-full bg-brand-navy/5 h-2.5 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${sub.color}`} style={{ width: `${sub.score}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Analytics Insights */}
                    {(() => {
                      const analysis = generateSimulationAnalytics(simReport);
                      return (
                        <div className="bg-white border border-brand-navy/5 rounded-[28px] p-6 shadow-sm space-y-6">
                          <h3 className="text-base font-extrabold text-brand-navy">Analytics Insights</h3>
                          <div className="space-y-4 text-xs font-bold text-brand-navy/80">
                            <div>
                              <span className="text-[9px] uppercase tracking-wider text-brand-navy/40 block">Best Performance</span>
                              <span className="text-sm font-black text-green-600 block mt-0.5 text-left">{analysis.bestSubject}</span>
                            </div>
                            <div className="w-full h-px bg-brand-navy/5" />
                            <div>
                              <span className="text-[9px] uppercase tracking-wider text-brand-navy/40 block">Weakest Performance</span>
                              <span className="text-sm font-black text-red-500 block mt-0.5 text-left">{analysis.weakestSubject}</span>
                            </div>
                            <div className="w-full h-px bg-brand-navy/5" />
                            <div>
                              <span className="text-[9px] uppercase tracking-wider text-brand-navy/40 block">Time Efficiency</span>
                              <span className="text-sm font-black text-indigo-600 block mt-0.5 text-left">{analysis.timeEfficiency}</span>
                            </div>
                            <div className="w-full h-px bg-brand-navy/5" />
                            <div>
                              <span className="text-[9px] uppercase tracking-wider text-brand-navy/40 block">Suggestions</span>
                              <p className="font-semibold text-brand-navy/60 leading-relaxed mt-1 text-left">
                                {simReport.passed 
                                  ? `Excellent mock result! To push your score even higher, prioritize refining your mastery in ${analysis.weakestSubject}.`
                                  : `To reach passing standards, we suggest intensive study sessions on ${analysis.weakestSubject} and completing targeted diagnostic tests before starting another full simulation.`}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Actions footer */}
                  <div className="flex items-center justify-between pt-6 border-t border-brand-navy/5">
                    <span className="text-xs font-semibold text-brand-navy/40">XP Earned: <span className="text-brand-orange font-bold">+{simReport.score > 170 ? 125 : 50} XP</span></span>
                    <button
                      onClick={() => {
                        setSimFinished(false);
                        setSimReport(null);
                      }}
                      className="px-8 py-3.5 bg-brand-navy text-white rounded-full font-black text-sm hover:bg-brand-navy/95 transition-all cursor-pointer"
                    >
                      Back to Simulator
                    </button>
                  </div>
                </div>
              ) : (
                /* INACTIVE EXAM SIMULATOR DASHBOARD */
                <div className="space-y-10 text-left">
                  <div className="space-y-2">
                    <h2 className="text-3xl font-black text-brand-navy tracking-tight">🎓 GED Exam Simulator</h2>
                    <p className="text-sm text-brand-navy/50 font-semibold">Take realistic, timed GED practice tests. Evaluate pass probabilities, predict score trends, and track historical accuracy snapshots.</p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Simulator Controls & Difficulty Selection */}
                    <div className="lg:col-span-2 bg-white rounded-[32px] p-6 md:p-8 border border-brand-navy/5 shadow-premium space-y-6 flex flex-col justify-between">
                      <div className="space-y-6">
                        <h3 className="text-lg font-black text-brand-navy">Start Full Exam</h3>
                        <p className="text-xs font-semibold text-brand-navy/55 leading-relaxed text-left">
                          This simulation generates a structured 40-question mock exam based on official subject weights (Math: 15, Reading: 10, Science: 8, Social Studies: 7) under a strict 90-minute ticking limit. Answers are auto-submitted at expiration.
                        </p>

                        <div className="space-y-3">
                          <span className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest block">Choose Difficulty</span>
                          <div className="grid grid-cols-3 gap-3">
                            {(["easy", "medium", "hard"] as const).map(diff => (
                              <button
                                key={diff}
                                onClick={() => setSimDifficulty(diff)}
                                className={`py-3 rounded-2xl font-black text-xs capitalize border transition-all cursor-pointer ${
                                  simDifficulty === diff
                                    ? 'bg-brand-navy text-white border-brand-navy shadow-sm'
                                    : 'bg-white text-brand-navy/60 border-brand-navy/5 hover:border-brand-navy/20'
                                }`}
                              >
                                {diff}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleStartSimulation(simDifficulty)}
                        className="w-full py-4 mt-6 bg-brand-orange text-white rounded-full font-black text-lg hover:bg-brand-orange/95 hover:shadow-xl shadow-brand-orange/15 transform active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                      >
                        Start Timed Simulation
                        <Play className="w-4 h-4 ml-1 fill-current" />
                      </button>
                    </div>

                    {/* Forecast Model Widget */}
                    {(() => {
                      const forecast = generateExamForecast();
                      return (
                        <div className="bg-white rounded-[32px] p-6 md:p-8 border border-brand-navy/5 shadow-premium space-y-6 relative overflow-hidden text-left">
                          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50/50 blur-[30px] rounded-full pointer-events-none" />
                          <h3 className="text-lg font-black text-brand-navy">Pass Forecast</h3>
                          
                          <div className="space-y-4">
                            <div className="text-center py-4 bg-bg-warm/30 rounded-2xl border border-brand-navy/5">
                              <span className="text-3xl font-black text-brand-navy block leading-none">{forecast.predictedScore}</span>
                              <span className="text-[9px] font-black text-brand-navy/40 uppercase tracking-widest mt-1 block">Predicted Score</span>
                            </div>

                            <div className="space-y-1">
                              <div className="flex justify-between items-end text-xs font-bold">
                                <span className="text-brand-navy/60">Pass Probability</span>
                                <span className="text-brand-navy">{forecast.passProbability}%</span>
                              </div>
                              <div className="w-full bg-brand-navy/5 h-2 rounded-full overflow-hidden">
                                <div className="h-full bg-brand-navy rounded-full" style={{ width: `${forecast.passProbability}%` }} />
                              </div>
                            </div>

                            <div className="space-y-1">
                              <div className="flex justify-between items-end text-xs font-bold">
                                <span className="text-brand-navy/60">Model Confidence</span>
                                <span className="text-brand-navy">{forecast.confidence}%</span>
                              </div>
                              <div className="w-full bg-brand-navy/5 h-2 rounded-full overflow-hidden">
                                <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${forecast.confidence}%` }} />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Summary Metric Dials */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-white rounded-3xl p-6 border border-brand-navy/5 shadow-premium text-center">
                      <div className="text-3xl font-black text-brand-navy">
                        {(() => {
                          const best = getBestSimulation();
                          return best ? best.score : '—';
                        })()}
                      </div>
                      <div className="text-[9px] font-black uppercase tracking-widest text-brand-navy/40 mt-1.5">Best Score</div>
                    </div>

                    <div className="bg-white rounded-3xl p-6 border border-brand-navy/5 shadow-premium text-center">
                      <div className="text-3xl font-black text-brand-navy">
                        {getAverageSimulation() ?? '—'}
                      </div>
                      <div className="text-[9px] font-black uppercase tracking-widest text-brand-navy/40 mt-1.5">Avg Score</div>
                    </div>

                    <div className="bg-white rounded-3xl p-6 border border-brand-navy/5 shadow-premium text-center">
                      <div className="text-3xl font-black text-green-600">
                        {(() => {
                          const completed = simHistory.filter(s => s.completedAt);
                          if (completed.length === 0) return '0%';
                          const passes = completed.filter(s => s.passed).length;
                          return Math.round((passes / completed.length) * 100) + '%';
                        })()}
                      </div>
                      <div className="text-[9px] font-black uppercase tracking-widest text-brand-navy/40 mt-1.5">Pass Rate</div>
                    </div>

                    <div className="bg-white rounded-3xl p-6 border border-brand-navy/5 shadow-premium text-center">
                      <div className="text-3xl font-black text-indigo-600">
                        {simHistory.filter(s => s.completedAt).length}
                      </div>
                      <div className="text-[9px] font-black uppercase tracking-widest text-brand-navy/40 mt-1.5">Simulations Taken</div>
                    </div>
                  </div>

                  {/* Historical Analytics Snapshot List */}
                  <div className="bg-white rounded-[32px] p-6 md:p-8 border border-brand-navy/5 shadow-premium space-y-6">
                    <h3 className="text-lg font-black text-brand-navy">Simulation History</h3>
                    {simHistory.filter(s => s.completedAt).length === 0 ? (
                      <div className="p-8 bg-bg-warm/30 border border-brand-navy/5 rounded-2xl text-center text-xs font-semibold text-brand-navy/40">
                        🎓 No simulated exams logged yet. Complete your first mock test above to see historical snapshots!
                      </div>
                    ) : (
                      <div className="divide-y divide-brand-navy/5 max-h-[400px] overflow-y-auto pr-2">
                        {simHistory
                          .filter(s => s.completedAt)
                          .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime())
                          .map(sim => (
                            <div key={sim.id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between text-xs font-bold gap-4 flex-wrap">
                              <div className="text-left">
                                <span className="text-sm font-black text-brand-navy">GED Mock Score: {sim.score}</span>
                                <div className="flex items-center gap-2 text-[10px] text-brand-navy/40 uppercase tracking-wider mt-1">
                                  <span>{new Date(sim.completedAt!).toLocaleDateString()}</span>
                                  <span>•</span>
                                  <span className="capitalize">{sim.difficulty}</span>
                                  <span>•</span>
                                  <span>{sim.durationMinutes} mins taken</span>
                                </div>
                              </div>

                              <div className="flex items-center gap-4">
                                <div className="text-right">
                                  <span className="text-[10px] text-brand-navy/40 uppercase tracking-wider block">Predictor Accuracy</span>
                                  <span className="text-brand-navy font-mono">{sim.accuracyPercentage ?? 100}%</span>
                                </div>
                                <span className={`px-4 py-2 rounded-xl text-xs font-black uppercase border ${
                                  sim.passed
                                    ? 'bg-green-50 text-green-700 border-green-100'
                                    : 'bg-red-50 text-red-600 border-red-100'
                                }`}>
                                  {sim.passed ? 'PASS' : 'FAIL'}
                                </span>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* TAB 4: SKILL MASTERY */}
          {activeTab === 'mastery' && (
            <motion.div
              key="mastery"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-10"
            >
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-brand-navy tracking-tight">Skill Breakdown</h2>
                <p className="text-sm text-brand-navy/50 font-semibold">Your current estimated competency ratings across core subcategories.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Math Mastery */}
                <div className="bg-white rounded-[32px] p-8 border border-brand-navy/5 shadow-premium space-y-6">
                  <div className="flex items-center gap-3 pb-4 border-b border-brand-navy/5">
                    <Calculator className="w-6 h-6 text-brand-orange" />
                    <h3 className="font-extrabold text-lg">Mathematical Reasoning</h3>
                  </div>
                  {[
                    { label: "Math Foundations", val: getTopicMastery("Math Foundations") },
                    { label: "Fractions Basics", val: getTopicMastery("Fractions Basics") },
                  ].map((skill, i) => {
                    const hasData = skill.val !== null;
                    return (
                      <div key={i} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-bold text-brand-navy/70">
                          <span>{skill.label}</span>
                          <span>{hasData ? `${skill.val}%` : "No Data Yet"}</span>
                        </div>
                        <div className="w-full bg-brand-navy/5 h-2.5 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-brand-orange rounded-full" 
                            style={{ width: `${hasData ? skill.val : 0}%` }} 
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Other Subjects */}
                <div className="bg-white rounded-[32px] p-8 border border-brand-navy/5 shadow-premium space-y-6">
                  <div className="flex items-center gap-3 pb-4 border-b border-brand-navy/5">
                    <BookOpen className="w-6 h-6 text-green-500" />
                    <h3 className="font-extrabold text-lg">Language Arts & Science</h3>
                  </div>
                  {[
                    { label: "Reading Foundations", val: getTopicMastery("Reading Foundations") },
                    { label: "Scientific Method", val: getTopicMastery("Scientific Method") },
                    { label: "Civics Foundations", val: getTopicMastery("Civics Foundations") },
                  ].map((skill, i) => {
                    const hasData = skill.val !== null;
                    return (
                      <div key={i} className="space-y-1.5">
                        <div className="flex justify-between text-xs font-bold text-brand-navy/70">
                          <span>{skill.label}</span>
                          <span>{hasData ? `${skill.val}%` : "No Data Yet"}</span>
                        </div>
                        <div className="w-full bg-brand-navy/5 h-2.5 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-green-500 rounded-full" 
                            style={{ width: `${hasData ? skill.val : 0}%` }} 
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* ─── MISSION STUDY & COMPLETION OVERLAY ─── */}
      <AnimatePresence>
        {activeLesson && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-brand-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-[32px] shadow-2xl border border-brand-navy/5 max-w-2xl w-full p-8 relative overflow-hidden flex flex-col justify-between min-h-[500px]"
            >
              {/* Close Button */}
              <button 
                onClick={() => setActiveLesson(null)}
                className="absolute top-6 right-6 text-brand-navy/40 hover:text-brand-navy cursor-pointer transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              {completionSuccess ? (
                // SUCCESS CELEBRATION
                <div className="text-center py-8 space-y-6 flex flex-col justify-between flex-1">
                  <div className="space-y-4">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600 shadow-lg relative animate-bounce">
                      <Award className="w-10 h-10" />
                      <div className="absolute inset-0 rounded-full border-2 border-green-500 animate-ping opacity-20" />
                    </div>
                    <h3 className="text-3xl font-black text-brand-navy">Mission Completed! 🎉</h3>
                    <p className="text-brand-navy/55 text-sm font-semibold max-w-sm mx-auto">
                      Incredible work! You read the concept details, passed the practice questions, and updated your study schedule. The next milestone has unlocked.
                    </p>
                  </div>

                  {/* Earned metrics */}
                  <div className="p-5 bg-green-50/50 rounded-2xl max-w-md mx-auto border border-green-100/50 flex justify-around w-full">
                    <div>
                      <div className="text-2xl font-black text-brand-navy">+{activeLesson.xp_reward}</div>
                      <div className="text-[9px] font-black text-brand-navy/40 uppercase tracking-widest mt-0.5">XP Earned</div>
                    </div>
                    <div className="w-px bg-green-100" />
                    <div>
                      <div className="text-2xl font-black text-green-600">UNLOCKED</div>
                      <div className="text-[9px] font-black text-brand-navy/40 uppercase tracking-widest mt-0.5">Next Mission</div>
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveLesson(null)}
                    className="w-full bg-brand-navy text-white py-4 rounded-full font-bold text-sm shadow-xl shadow-brand-navy/10 hover:bg-brand-navy/90 active:scale-95 transition-all cursor-pointer"
                  >
                    Return to Dashboard
                  </button>
                </div>
              ) : quizResult ? (
                // SCORE SCREEN
                <div className="text-center py-8 space-y-6 flex flex-col justify-between flex-1">
                  <div className="space-y-4">
                    <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto text-white shadow-lg relative ${
                      quizResult.passed ? 'bg-green-500' : 'bg-red-500'
                    }`}>
                      {quizResult.passed ? <CheckCircle2 className="w-10 h-10" /> : <X className="w-10 h-10" />}
                    </div>
                    <h3 className="text-3xl font-black text-brand-navy">
                      {quizResult.passed ? "Practice Passed! 🎉" : "Practice Failed ❌"}
                    </h3>
                    <p className="text-brand-navy/55 text-sm font-semibold max-w-sm mx-auto">
                      {quizResult.passed 
                        ? `Great job! You answered ${quizResult.correctAnswers} out of ${quizResult.totalQuestions} questions correctly.`
                        : `You answered ${quizResult.correctAnswers} out of ${quizResult.totalQuestions} questions correctly. You need 70% accuracy to pass this mission.`
                      }
                    </p>
                  </div>

                  {/* Accuracy Card */}
                  <div className={`p-6 rounded-2xl max-w-xs mx-auto border flex justify-around w-full ${
                    quizResult.passed ? 'bg-green-50/50 border-green-100' : 'bg-red-50/50 border-red-100'
                  }`}>
                    <div>
                      <div className="text-2xl font-black text-brand-navy">{quizResult.accuracy}%</div>
                      <div className="text-[8px] font-black text-brand-navy/40 uppercase tracking-widest mt-0.5">Accuracy</div>
                    </div>
                    <div className="w-px bg-brand-navy/10" />
                    <div>
                      <div className={`text-2xl font-black ${quizResult.passed ? 'text-green-600' : 'text-red-500'}`}>
                        {quizResult.passed ? "PASS" : "FAIL"}
                      </div>
                      <div className="text-[8px] font-black text-brand-navy/40 uppercase tracking-widest mt-0.5">Status</div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {quizResult.passed ? (
                      <button
                        onClick={handleCompleteMission}
                        disabled={completing}
                        className="w-full bg-brand-orange text-white py-4 rounded-full font-bold text-sm shadow-xl shadow-brand-orange/10 hover:bg-brand-orange/90 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {completing ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Completing Mission...
                          </>
                        ) : (
                          <>
                            Complete Mission
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        onClick={handleRetryQuiz}
                        className="w-full bg-brand-navy text-white py-4 rounded-full font-bold text-sm shadow-xl shadow-brand-navy/10 hover:bg-brand-navy/90 active:scale-95 transition-all cursor-pointer"
                      >
                        Try Again
                      </button>
                    )}
                  </div>
                </div>
              ) : quizActive && quizQuestions.length > 0 ? (
                // INTERACTIVE QUIZ QUESTIONS
                <div className="space-y-6 flex-1 flex flex-col justify-between">
                  <div className="space-y-4">
                    <span className="bg-brand-orange/15 text-brand-orange text-[10px] font-black uppercase px-3 py-1 rounded-full">
                      Question {quizCurrentIndex + 1} of {quizQuestions.length}
                    </span>
                    <h3 className="text-xl md:text-2xl font-extrabold text-brand-navy tracking-tight leading-tight">
                      {quizQuestions[quizCurrentIndex].question}
                    </h3>
                  </div>

                  {/* Options */}
                  <div className="space-y-3 pt-4">
                    {quizQuestions[quizCurrentIndex].options.map((opt: string, idx: number) => {
                      const isSelected = practiceSelectedOption === opt;
                      const isCorrectAnswer = quizQuestions[quizCurrentIndex].correctAnswer === opt;
                      
                      let optionStyle = "border-brand-navy/5 bg-white text-brand-navy hover:border-brand-navy/20";
                      
                      if (isSelected) {
                        optionStyle = "border-brand-navy bg-brand-navy/5 text-brand-navy";
                      }
                      
                      if (practiceAnswered) {
                        if (isCorrectAnswer) {
                          optionStyle = "border-green-500 bg-green-50 text-green-700";
                        } else if (isSelected) {
                          optionStyle = "border-brand-orange bg-brand-peach text-brand-orange";
                        } else {
                          optionStyle = "border-brand-navy/5 bg-white text-brand-navy/40 cursor-not-allowed";
                        }
                      }

                      return (
                        <button
                          key={idx}
                          disabled={practiceAnswered}
                          onClick={() => setPracticeSelectedOption(opt)}
                          className={`w-full text-left p-5 rounded-2xl border-2 font-bold text-sm transition-all cursor-pointer flex justify-between items-center ${optionStyle}`}
                        >
                          <span>{opt}</span>
                          {practiceAnswered && isCorrectAnswer && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                          {practiceAnswered && isSelected && !isCorrectAnswer && <AlertTriangle className="w-5 h-5 text-brand-orange" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation card */}
                  <AnimatePresence>
                    {practiceAnswered && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="bg-brand-blue-soft/30 border border-brand-navy/5 rounded-2xl p-4 mt-4 text-xs text-brand-navy/70 leading-relaxed font-semibold"
                      >
                        <div className="font-black text-brand-navy mb-1 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-brand-orange" />
                          AI Tutor Explanation
                        </div>
                        {quizQuestions[quizCurrentIndex].explanation}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Footer controls */}
                  <div className="pt-4 flex justify-end">
                    {!practiceAnswered ? (
                      <button
                        onClick={handleQuizSubmitAnswer}
                        disabled={practiceSelectedOption === null}
                        className="bg-brand-navy text-white px-8 py-4 rounded-full font-bold text-sm hover:bg-brand-navy/90 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-all"
                      >
                        Submit Answer
                      </button>
                    ) : (
                      <button
                        onClick={handleQuizNextQuestion}
                        className="bg-brand-orange text-white px-8 py-4 rounded-full font-bold text-sm hover:bg-brand-orange/90 cursor-pointer transition-all flex items-center gap-2 group"
                      >
                        {quizCurrentIndex === quizQuestions.length - 1 ? 'Finish Quiz' : 'Next Question'}
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                // LESSON VIEW
                <div className="space-y-6 flex-1 flex flex-col justify-between">
                  <div className="space-y-4">
                    <span className="bg-brand-peach text-brand-orange text-[10px] font-black uppercase px-3 py-1 rounded-full">
                      {activeLesson.subject} Lesson
                    </span>
                    <h3 className="text-2xl md:text-3xl font-black text-brand-navy tracking-tight leading-tight">
                      {activeLesson.topic}
                    </h3>

                    {/* Metadata Badges */}
                    <div className="flex gap-3 text-xs font-bold pt-1">
                      <span className="flex items-center gap-1 bg-bg-warm px-3 py-1.5 rounded-xl text-brand-navy/60">
                        <Clock className="w-3.5 h-3.5 text-brand-orange" />
                        {activeLesson.estimated_minutes} mins
                      </span>
                      <span className="flex items-center gap-1 bg-bg-warm px-3 py-1.5 rounded-xl text-brand-navy/60">
                        <Zap className="w-3.5 h-3.5 text-yellow-500" />
                        +{activeLesson.xp_reward} XP
                      </span>
                    </div>
                  </div>

                  {/* Lesson Reading Container */}
                  <div className="flex-1 bg-[#FAF9F5] border border-[#EBE8DF] rounded-2xl p-6 md:p-8 font-serif text-brand-navy/80 text-base leading-relaxed overflow-y-auto max-h-[300px] shadow-inner">
                    <p>{activeLesson.content}</p>
                  </div>

                  {/* Action Button */}
                  <div className="pt-4 flex justify-end">
                    <button
                      onClick={handleStartPractice}
                      className="bg-brand-orange text-white px-8 py-4 rounded-full font-bold text-base hover:bg-brand-orange/90 active:scale-95 shadow-xl shadow-brand-orange/20 transition-all flex items-center gap-2 cursor-pointer"
                    >
                      Start Practice
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── INTERACTIVE MOCK QUIZ / MISSION MODAL ─── */}
      <AnimatePresence>
        {activeQuiz && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-brand-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-[32px] shadow-2xl border border-brand-navy/5 max-w-2xl w-full p-8 relative overflow-hidden flex flex-col justify-between min-h-[500px]"
            >
              {/* Close Button */}
              {!quizFinished && (
                <button 
                  onClick={() => setActiveQuiz(null)}
                  className="absolute top-6 right-6 text-brand-navy/40 hover:text-brand-navy cursor-pointer transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              )}

              {/* Progress bar */}
              <div className="w-full bg-bg-warm h-2 rounded-full overflow-hidden mb-6">
                <div 
                  className="h-full bg-brand-orange transition-all duration-300"
                  style={{ width: `${((quizQuestionIndex + (quizAnswered ? 1 : 0)) / activeQuiz.questions.length) * 100}%` }}
                />
              </div>

              {!quizFinished ? (
                // QUIZ CONTENT
                <div className="space-y-6 flex-1 flex flex-col justify-between">
                  <div className="space-y-4">
                    <span className="bg-brand-orange/15 text-brand-orange text-[10px] font-black uppercase px-3 py-1 rounded-full">
                      Question {quizQuestionIndex + 1} of {activeQuiz.questions.length}
                    </span>
                    <h3 className="text-xl md:text-2xl font-extrabold text-brand-navy tracking-tight leading-tight">
                      {activeQuiz.questions[quizQuestionIndex].question}
                    </h3>
                  </div>

                  {/* Options */}
                  <div className="space-y-3 pt-6">
                    {activeQuiz.questions[quizQuestionIndex].options.map((opt, idx) => {
                      const isSelected = quizSelectedOption === idx;
                      const currentQ = activeQuiz.questions[quizQuestionIndex];
                      const isCorrectAnswer = currentQ.correct === idx;
                      
                      let optionStyle = "border-brand-navy/5 bg-white text-brand-navy hover:border-brand-navy/20";
                      
                      if (isSelected) {
                        optionStyle = "border-brand-navy bg-brand-navy/5 text-brand-navy";
                      }
                      
                      if (quizAnswered) {
                        if (isCorrectAnswer) {
                          optionStyle = "border-green-500 bg-green-50 text-green-700";
                        } else if (isSelected) {
                          optionStyle = "border-brand-orange bg-brand-peach text-brand-orange";
                        } else {
                          optionStyle = "border-brand-navy/5 bg-white text-brand-navy/40 cursor-not-allowed";
                        }
                      }

                      return (
                        <button
                          key={idx}
                          disabled={quizAnswered}
                          onClick={() => setQuizSelectedOption(idx)}
                          className={`w-full text-left p-5 rounded-2xl border-2 font-bold text-sm transition-all cursor-pointer flex justify-between items-center ${optionStyle}`}
                        >
                          <span>{opt}</span>
                          {quizAnswered && isCorrectAnswer && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                          {quizAnswered && isSelected && !isCorrectAnswer && <AlertTriangle className="w-5 h-5 text-brand-orange" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation card */}
                  <AnimatePresence>
                    {quizAnswered && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="bg-brand-blue-soft/30 border border-brand-navy/5 rounded-2xl p-4 mt-6 text-xs text-brand-navy/70 leading-relaxed font-semibold"
                      >
                        <div className="font-black text-brand-navy mb-1 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-brand-orange" />
                          AI Tutor Explanation
                        </div>
                        {activeQuiz.questions[quizQuestionIndex].explanation}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Footer controls */}
                  <div className="pt-8 flex justify-end">
                    {!quizAnswered ? (
                      <button
                        onClick={handleQuizAnswer}
                        disabled={quizSelectedOption === null}
                        className="bg-brand-navy text-white px-8 py-4 rounded-full font-bold text-sm hover:bg-brand-navy/90 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-all"
                      >
                        Check Answer
                      </button>
                    ) : (
                      <button
                        onClick={handleQuizNext}
                        className="bg-brand-orange text-white px-8 py-4 rounded-full font-bold text-sm hover:bg-brand-orange/90 cursor-pointer transition-all flex items-center gap-2 group"
                      >
                        {quizQuestionIndex === activeQuiz.questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    )}
                  </div>
                </div>
              ) : activeQuiz.title === "Diagnostic Retest" && activeRetestResult ? (
                // DIAGNOSTIC RETEST RESULT SUMMARY
                <div className="text-center py-6 space-y-6 flex flex-col justify-between flex-1">
                  <div className="space-y-4 animate-fade-in">
                    <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto shadow-lg ${
                      activeRetestResult.improvementStatus === 'Improved'
                        ? 'bg-green-100 text-green-600'
                        : activeRetestResult.improvementStatus === 'Declined'
                          ? 'bg-red-100 text-red-600'
                          : 'bg-indigo-100 text-indigo-600'
                    }`}>
                      <Sparkles className="w-10 h-10" />
                    </div>
                    <h3 className="text-2xl font-black text-brand-navy">Diagnostic Complete</h3>
                    <p className="text-brand-navy/55 text-sm font-semibold max-w-sm mx-auto">
                      Status: <span className={`font-black ${
                        activeRetestResult.improvementStatus === 'Improved'
                          ? 'text-green-600'
                          : activeRetestResult.improvementStatus === 'Declined'
                            ? 'text-red-600'
                            : 'text-brand-navy'
                      }`}>{activeRetestResult.improvementStatus}</span>
                      <br />
                      You scored {activeRetestResult.correctAnswers} / {activeRetestResult.totalQuestions} ({activeRetestResult.accuracy}%) on the diagnostic retest.
                    </p>
                  </div>

                  <div className="p-4 bg-bg-warm rounded-2xl max-w-xs mx-auto border border-brand-navy/5 flex justify-around w-full">
                     <div>
                       <div className={`text-2xl font-black ${activeRetestResult.masteryGain > 0 ? 'text-green-600' : activeRetestResult.masteryGain < 0 ? 'text-red-600' : 'text-brand-navy'}`}>
                         {activeRetestResult.masteryGain >= 0 ? `+${activeRetestResult.masteryGain}%` : `${activeRetestResult.masteryGain}%`}
                       </div>
                       <div className="text-[8px] font-black text-brand-navy/40 uppercase tracking-widest mt-0.5 font-mono">Mastery Gain</div>
                     </div>
                     <div className="w-px bg-brand-navy/10" />
                     <div>
                       <div className={`text-2xl font-black ${activeRetestResult.passProbabilityGain > 0 ? 'text-indigo-600' : activeRetestResult.passProbabilityGain < 0 ? 'text-red-600' : 'text-brand-navy'}`}>
                         {activeRetestResult.passProbabilityGain >= 0 ? `+${activeRetestResult.passProbabilityGain}%` : `${activeRetestResult.passProbabilityGain}%`}
                       </div>
                       <div className="text-[8px] font-black text-brand-navy/40 uppercase tracking-widest mt-0.5 font-mono">Pass Prob.</div>
                     </div>
                  </div>

                  <div className="text-left space-y-2 max-w-xs mx-auto pt-2 max-h-48 overflow-y-auto w-full px-2">
                    <h4 className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest">Mastery Updates</h4>
                    {Object.entries(activeRetestResult.masteryUpdates).map(([topic, details]: [string, any]) => (
                      <div key={topic} className="flex justify-between items-center text-xs font-bold border-b border-brand-navy/5 pb-1">
                        <span className="text-brand-navy text-ellipsis overflow-hidden whitespace-nowrap max-w-[150px]">{topic}</span>
                        <span className="text-brand-navy/60 shrink-0">
                          {details.oldMastery}% → {details.newMastery}% 
                          <span className={`ml-1.5 font-extrabold ${details.change > 0 ? 'text-green-600' : details.change < 0 ? 'text-red-600' : 'text-brand-navy/40'}`}>
                            ({details.change >= 0 ? `+${details.change}` : details.change})
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      setActiveQuiz(null);
                      setActiveRetestResult(null);
                      setRetestAnswers([]);
                    }}
                    className="w-full bg-brand-navy text-white py-4 rounded-full font-bold text-sm shadow-xl shadow-brand-navy/10 cursor-pointer"
                  >
                    Return to Dashboard
                  </button>
                </div>
              ) : (
                // QUIZ RESULT SUMMARY
                <div className="text-center py-8 space-y-6 flex flex-col justify-between flex-1">
                  <div className="space-y-4">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600 shadow-lg">
                      <Award className="w-10 h-10" />
                    </div>
                    <h3 className="text-3xl font-black text-brand-navy">Mission Mastered!</h3>
                    <p className="text-brand-navy/55 text-sm font-semibold max-w-sm mx-auto">
                      Congratulations! You scored {quizScore} out of {activeQuiz.questions.length} correct on today's drill. Your readiness rating is increasing.
                    </p>
                  </div>

                  <div className="p-4 bg-bg-warm rounded-2xl max-w-xs mx-auto border border-brand-navy/5 flex justify-around">
                     <div>
                       <div className="text-2xl font-black text-brand-navy">+{activeQuiz.questions.length * 20}</div>
                       <div className="text-[8px] font-black text-brand-navy/40 uppercase tracking-widest mt-0.5">XP Earned</div>
                     </div>
                     <div className="w-px bg-brand-navy/10" />
                     <div>
                       <div className="text-2xl font-black text-green-600">+{Math.round((quizScore / activeQuiz.questions.length) * 4)}%</div>
                       <div className="text-[8px] font-black text-brand-navy/40 uppercase tracking-widest mt-0.5">Readiness Up</div>
                     </div>
                  </div>

                  <button
                    onClick={() => setActiveQuiz(null)}
                    className="w-full bg-brand-navy text-white py-4 rounded-full font-bold text-sm shadow-xl shadow-brand-navy/10 cursor-pointer"
                  >
                    Return to Dashboard
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── FLOATING AI CHAT ASSISTANT PANEL ─── */}
      <div className="fixed bottom-6 right-6 z-40">
        
        {/* Toggle Button */}
        <motion.button
          onClick={() => setChatOpen(prev => !prev)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-14 h-14 bg-brand-navy text-white rounded-full flex items-center justify-center shadow-2xl relative cursor-pointer"
        >
          {chatOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6 text-brand-orange animate-pulse" />}
        </motion.button>

        {/* Chat Window */}
        <AnimatePresence>
          {chatOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="absolute bottom-18 right-0 w-80 sm:w-96 h-[480px] bg-white rounded-[32px] shadow-2xl border border-brand-navy/5 flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="bg-brand-navy text-white p-5 flex items-center gap-3">
                 <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                   <Sparkles className="w-5 h-5 text-brand-orange animate-bounce" />
                 </div>
                 <div>
                   <h4 className="font-extrabold text-sm leading-tight">AptivonAI Chat Tutor</h4>
                   <span className="text-[9px] font-black uppercase text-white/50 tracking-wider">Gemini Powered</span>
                 </div>
              </div>

              {/* Message List */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-bg-warm/50">
                {chatMessages.map((msg, i) => (
                  <div 
                    key={i} 
                    className={`flex ${msg.role === 'model' ? 'justify-start' : 'justify-end'}`}
                  >
                    <div className={`max-w-[80%] rounded-[20px] px-4 py-3 text-xs leading-relaxed font-semibold shadow-sm ${
                      msg.role === 'model' 
                        ? 'bg-white text-brand-navy border border-brand-navy/5' 
                        : 'bg-brand-navy text-white'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}

                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="max-w-[80%] rounded-[20px] px-4 py-3 bg-white text-brand-navy border border-brand-navy/5 flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-brand-orange" />
                      <span className="text-[11px] text-brand-navy/50 font-bold">Tutor is writing...</span>
                    </div>
                  </div>
                )}
                
                <div ref={chatBottomRef} />
              </div>

              {/* Input Form */}
              <form onSubmit={handleSendChatMessage} className="p-3 border-t border-brand-navy/5 bg-white flex gap-2">
                 <input
                   type="text"
                   value={chatInput}
                   onChange={e => setChatInput(e.target.value)}
                   placeholder="Ask me to explain any GED topic..."
                   className="flex-1 px-4 py-3 bg-bg-warm border border-transparent rounded-full focus:border-brand-orange text-xs font-bold outline-none placeholder:text-brand-navy/30"
                 />
                 <button 
                   type="submit" 
                   disabled={!chatInput.trim() || chatLoading}
                   className="w-10 h-10 bg-brand-navy text-white rounded-full flex items-center justify-center shadow hover:bg-brand-navy/90 disabled:opacity-50 cursor-pointer"
                 >
                   <Send className="w-4 h-4 text-brand-orange" />
                 </button>
              </form>

            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Gamification Toasts */}
        <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm pointer-events-none">
          <AnimatePresence>
            {toasts.map(toast => (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}
                className={`pointer-events-auto p-4 rounded-2xl shadow-premium border flex items-start gap-3 backdrop-blur-md ${
                  toast.type === 'levelup'
                    ? 'bg-yellow-50/90 border-yellow-200 text-yellow-900'
                    : 'bg-indigo-50/90 border-indigo-200 text-indigo-900'
                }`}
              >
                <div className="text-xl">
                  {toast.type === 'levelup' ? '⭐' : '🏆'}
                </div>
                <div className="flex-1">
                  <div className="text-[10px] font-black uppercase tracking-wider opacity-60 text-left">
                    {toast.title}
                  </div>
                  <div className="font-extrabold text-sm mt-0.5 whitespace-pre-line text-left">
                    {toast.message}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                  className="text-current opacity-55 hover:opacity-100 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

      </div>

    </div>
  );
};
