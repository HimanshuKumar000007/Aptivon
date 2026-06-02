export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  totalStudyDays: number;
  lastStudyDate: string | null;
  weeklyConsistency: number;
  studyDaysThisMonth: number;
}

export interface StudySession {
  date: string; // YYYY-MM-DD
  type: "mission" | "quiz" | "revision";
}

export interface StreakAchievement {
  milestone: number;
  unlocked: boolean;
}

const STREAK_DATA_KEY = "aptivon_streak_data";
const STUDY_SESSIONS_KEY = "aptivon_study_sessions";

/**
 * Returns local date formatted as YYYY-MM-DD.
 */
export function getTodayString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Adds offset days to a YYYY-MM-DD formatted date string.
 */
export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  const targetY = date.getFullYear();
  const targetM = String(date.getMonth() + 1).padStart(2, '0');
  const targetD = String(date.getDate()).padStart(2, '0');
  return `${targetY}-${targetM}-${targetD}`;
}

/**
 * Loads study sessions from localStorage.
 */
export function loadSessions(): StudySession[] {
  if (typeof window === "undefined" || !window.localStorage) {
    return [];
  }
  try {
    const data = window.localStorage.getItem(STUDY_SESSIONS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to parse study sessions from localStorage:", e);
    return [];
  }
}

/**
 * Saves study sessions to localStorage.
 */
export function saveSessions(sessions: StudySession[]): void {
  if (typeof window === "undefined" || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(STUDY_SESSIONS_KEY, JSON.stringify(sessions));
  } catch (e) {
    console.error("Failed to save study sessions to localStorage:", e);
  }
}

/**
 * Loads raw streak data from localStorage store.
 */
export function getStreakDataFromStore(): StreakData {
  const emptyDefault: StreakData = {
    currentStreak: 0,
    longestStreak: 0,
    totalStudyDays: 0,
    lastStudyDate: null,
    weeklyConsistency: 0,
    studyDaysThisMonth: 0
  };

  if (typeof window === "undefined" || !window.localStorage) {
    return emptyDefault;
  }
  try {
    const data = window.localStorage.getItem(STREAK_DATA_KEY);
    return data ? JSON.parse(data) : emptyDefault;
  } catch (e) {
    console.error("Failed to parse streak data from localStorage:", e);
    return emptyDefault;
  }
}

/**
 * Saves streak data back to localStorage store.
 */
export function saveStreakData(data: StreakData): void {
  if (typeof window === "undefined" || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(STREAK_DATA_KEY, JSON.stringify(data));
  } catch (e) {
    console.error("Failed to save streak data to localStorage:", e);
  }
}

/**
 * Record a study activity (mission, quiz, revision) for today.
 */
export function recordStudyActivity(type: "mission" | "quiz" | "revision"): void {
  const sessions = loadSessions();
  const today = getTodayString();

  // Avoid duplicate study days
  const hasSessionToday = sessions.some(s => s.date === today);
  if (!hasSessionToday) {
    sessions.push({ date: today, type });
    saveSessions(sessions);
  }

  // Recalculate streak values
  const currentStreak = calculateCurrentStreak(sessions);
  const stored = getStreakDataFromStore();
  const longestStreak = Math.max(stored.longestStreak, currentStreak);
  const totalStudyDays = new Set(sessions.map(s => s.date)).size;
  const weeklyConsistency = calculateWeeklyConsistency(sessions);

  const yearMonth = today.substring(0, 7);
  const studyDaysThisMonth = new Set(
    sessions
      .filter(s => s.date.startsWith(yearMonth))
      .map(s => s.date)
  ).size;

  const updatedData: StreakData = {
    currentStreak,
    longestStreak,
    totalStudyDays,
    lastStudyDate: today,
    weeklyConsistency,
    studyDaysThisMonth
  };

  saveStreakData(updatedData);
}

/**
 * Calculates current streak count based on consecutive study days.
 */
export function calculateCurrentStreak(sessions: StudySession[]): number {
  if (sessions.length === 0) return 0;

  const uniqueDates = new Set(sessions.map(s => s.date));
  const today = getTodayString();
  const yesterday = addDays(today, -1);

  // If user did not study today or yesterday, streak is broken
  if (!uniqueDates.has(today) && !uniqueDates.has(yesterday)) {
    return 0;
  }

  // Traverse backwards from active end date
  let checkDate = uniqueDates.has(today) ? today : yesterday;
  let streak = 0;

  while (uniqueDates.has(checkDate)) {
    streak++;
    checkDate = addDays(checkDate, -1);
  }

  return streak;
}

/**
 * Returns longest streak achieved.
 */
export function getLongestStreak(): number {
  return getStreakData().longestStreak;
}

/**
 * Computes weekly consistency percentage based on last 7 days.
 */
export function calculateWeeklyConsistency(sessions: StudySession[]): number {
  const today = getTodayString();
  const uniqueDates = new Set(sessions.map(s => s.date));

  let daysStudied = 0;
  for (let i = 0; i < 7; i++) {
    const targetDate = addDays(today, -i);
    if (uniqueDates.has(targetDate)) {
      daysStudied++;
    }
  }

  return Math.round((daysStudied / 7) * 100);
}

/**
 * Returns percentage of consistency for the past week.
 */
export function getWeeklyConsistency(): number {
  return getStreakData().weeklyConsistency;
}

/**
 * Compiles dynamic streak data representation.
 */
export function getStreakData(): StreakData {
  const sessions = loadSessions();
  const stored = getStreakDataFromStore();
  const current = calculateCurrentStreak(sessions);
  const longest = Math.max(stored.longestStreak, current);
  const total = new Set(sessions.map(s => s.date)).size;
  const today = getTodayString();
  const yearMonth = today.substring(0, 7);
  const thisMonth = new Set(sessions.filter(s => s.date.startsWith(yearMonth)).map(s => s.date)).size;

  return {
    currentStreak: current,
    longestStreak: longest,
    totalStudyDays: total,
    lastStudyDate: sessions.length > 0 ? sessions[sessions.length - 1].date : null,
    weeklyConsistency: calculateWeeklyConsistency(sessions),
    studyDaysThisMonth: thisMonth
  };
}

/**
 * Maps consistency to qualitative level bands.
 */
export function getConsistencyLevel(weeklyConsistency: number): "Poor" | "Fair" | "Good" | "Excellent" {
  if (weeklyConsistency < 30) return "Poor";
  if (weeklyConsistency < 60) return "Fair";
  if (weeklyConsistency < 80) return "Good";
  return "Excellent";
}

/**
 * Resolves remaining days to next milestone target.
 */
export function getNextMilestone(current: number): { current: number; nextMilestone: number | null; daysRemaining: number | null } {
  const milestones = [3, 7, 14, 30, 60, 100];
  const next = milestones.find(m => m > current) || null;
  const remaining = next !== null ? next - current : null;

  return {
    current,
    nextMilestone: next,
    daysRemaining: remaining
  };
}

/**
 * Calculates number of studied and missed days over the past 30 days.
 */
export function getMissedDaysLast30(sessions: StudySession[] = loadSessions()): { studied: number; missed: number } {
  const today = getTodayString();
  const uniqueDates = new Set(sessions.map(s => s.date));

  let studied = 0;
  for (let i = 0; i < 30; i++) {
    const targetDate = addDays(today, -i);
    if (uniqueDates.has(targetDate)) {
      studied++;
    }
  }

  return {
    studied,
    missed: 30 - studied
  };
}

/**
 * Retrieves the achievement milestone unlock status.
 */
export function getStreakAchievements(longestStreak: number): StreakAchievement[] {
  const milestones = [3, 7, 14, 30, 60, 100];
  return milestones.map(m => ({
    milestone: m,
    unlocked: longestStreak >= m
  }));
}
