import { getStreakData } from "./streakEngine";

export interface XPData {
  totalXP: number;
  currentLevel: number;
}

export interface LevelInfo {
  currentLevel: number;
  currentXP: number;
  nextLevelXP: number;
  progressPercent: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: "mission" | "quiz" | "revision" | "streak" | "level";
  rarity: "common" | "rare" | "epic" | "legendary";
  unlocked: boolean;
  unlockedAt: string | null;
}

export interface GamificationStats {
  missionsCompleted: number;
  quizzesPassed: number;
  revisionsCompleted: number;
}

const XP_DATA_KEY = "aptivon_xp_data";
const ACHIEVEMENTS_KEY = "aptivon_achievements";
const STATS_KEY = "aptivon_gamification_stats";

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: "FIRST_MISSION",
    title: "First Step",
    description: "Complete your first study mission",
    category: "mission",
    rarity: "common",
    unlocked: false,
    unlockedAt: null
  },
  {
    id: "QUIZ_MASTER",
    title: "Quiz Master",
    description: "Pass 10 quizzes with a score of 70% or higher",
    category: "quiz",
    rarity: "rare",
    unlocked: false,
    unlockedAt: null
  },
  {
    id: "REVISION_WARRIOR",
    title: "Revision Warrior",
    description: "Complete 25 revision topics",
    category: "revision",
    rarity: "epic",
    unlocked: false,
    unlockedAt: null
  },
  {
    id: "CONSISTENCY_STARTER",
    title: "Consistency Starter",
    description: "Achieve a 3-day study streak",
    category: "streak",
    rarity: "common",
    unlocked: false,
    unlockedAt: null
  },
  {
    id: "WEEKLY_CHAMPION",
    title: "Weekly Champion",
    description: "Achieve a 7-day study streak",
    category: "streak",
    rarity: "rare",
    unlocked: false,
    unlockedAt: null
  },
  {
    id: "MONTHLY_WARRIOR",
    title: "Monthly Warrior",
    description: "Achieve a 30-day study streak",
    category: "streak",
    rarity: "epic",
    unlocked: false,
    unlockedAt: null
  },
  {
    id: "LEVEL_5",
    title: "High Five",
    description: "Reach Level 5",
    category: "level",
    rarity: "rare",
    unlocked: false,
    unlockedAt: null
  },
  {
    id: "LEVEL_10",
    title: "GED Ready Elite",
    description: "Reach Level 10",
    category: "level",
    rarity: "legendary",
    unlocked: false,
    unlockedAt: null
  },
  {
    id: "SIMULATION_MASTER",
    title: "Simulation Master",
    description: "Pass 5 exam simulations",
    category: "quiz",
    rarity: "epic",
    unlocked: false,
    unlockedAt: null
  }
];

/**
 * Returns the cumulative start XP required for a given level.
 */
export function getXPForLevel(level: number): number {
  if (level <= 1) return 0;
  if (level === 2) return 100;
  if (level === 3) return 250;
  if (level === 4) return 450;
  if (level === 5) return 700;
  if (level === 6) return 1000;
  
  // For L >= 7: L6 needs 1000 XP + 6 * 250 (1500 XP) = 2500 XP.
  let xp = 1000;
  for (let l = 6; l < level; l++) {
    xp += l * 250;
  }
  return xp;
}

/**
 * Calculates current level based on total cumulative XP.
 */
export function calculateLevel(totalXP: number): number {
  if (totalXP < 0) return 1;
  let level = 1;
  while (true) {
    const nextXP = getXPForLevel(level + 1);
    if (totalXP >= nextXP) {
      level++;
    } else {
      break;
    }
  }
  return level;
}

/**
 * Loads cumulative XP data from localStorage.
 */
export function getXPData(): XPData {
  const emptyDefault: XPData = {
    totalXP: 0,
    currentLevel: 1
  };

  if (typeof window === "undefined" || !window.localStorage) {
    return emptyDefault;
  }
  try {
    const data = window.localStorage.getItem(XP_DATA_KEY);
    return data ? JSON.parse(data) : emptyDefault;
  } catch (e) {
    console.error("Failed to parse XP data from localStorage:", e);
    return emptyDefault;
  }
}

/**
 * Saves cumulative XP data to localStorage.
 */
export function saveXPData(data: XPData): void {
  if (typeof window === "undefined" || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(XP_DATA_KEY, JSON.stringify(data));
  } catch (e) {
    console.error("Failed to save XP data to localStorage:", e);
  }
}

/**
 * Loads achievements status list from localStorage.
 */
export function getAchievements(): Achievement[] {
  if (typeof window === "undefined" || !window.localStorage) {
    return DEFAULT_ACHIEVEMENTS;
  }
  try {
    const data = window.localStorage.getItem(ACHIEVEMENTS_KEY);
    if (!data) {
      // Initialize if empty
      window.localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(DEFAULT_ACHIEVEMENTS));
      return DEFAULT_ACHIEVEMENTS;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error("Failed to parse achievements from localStorage:", e);
    return DEFAULT_ACHIEVEMENTS;
  }
}

/**
 * Saves achievements list to localStorage.
 */
export function saveAchievements(achievements: Achievement[]): void {
  if (typeof window === "undefined" || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(achievements));
  } catch (e) {
    console.error("Failed to save achievements to localStorage:", e);
  }
}

/**
 * Loads gamification activity stats from localStorage.
 */
export function getStats(): GamificationStats {
  const emptyDefault: GamificationStats = {
    missionsCompleted: 0,
    quizzesPassed: 0,
    revisionsCompleted: 0
  };

  if (typeof window === "undefined" || !window.localStorage) {
    return emptyDefault;
  }
  try {
    const data = window.localStorage.getItem(STATS_KEY);
    return data ? JSON.parse(data) : emptyDefault;
  } catch (e) {
    console.error("Failed to parse gamification stats from localStorage:", e);
    return emptyDefault;
  }
}

/**
 * Saves gamification activity stats to localStorage.
 */
export function saveStats(stats: GamificationStats): void {
  if (typeof window === "undefined" || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch (e) {
    console.error("Failed to save gamification stats to localStorage:", e);
  }
}

/**
 * Increments a gamification activity stat counter by a specified amount (default 1).
 */
export function incrementStat(stat: keyof GamificationStats, amount: number = 1): void {
  const stats = getStats();
  stats[stat] += amount;
  saveStats(stats);
}

/**
 * Appends new XP and returns level up indicator + new level value.
 */
export function addXP(amount: number): { levelUp: boolean; newLevel: number } {
  const xpData = getXPData();
  const oldLevel = xpData.currentLevel;
  const newXP = xpData.totalXP + amount;
  const newLevel = calculateLevel(newXP);
  
  const updated: XPData = {
    totalXP: newXP,
    currentLevel: newLevel
  };
  
  saveXPData(updated);
  
  return {
    levelUp: newLevel > oldLevel,
    newLevel
  };
}

/**
 * Compiles dashboard helper for Level and XP information.
 */
export function getLevelInfo(): LevelInfo {
  const xpData = getXPData();
  const currentXP = xpData.totalXP;
  const currentLevel = xpData.currentLevel;
  const nextLevelXP = getXPForLevel(currentLevel + 1);
  const startXP = getXPForLevel(currentLevel);
  const range = nextLevelXP - startXP;
  
  const progressPercent = range > 0 
    ? Math.round(((currentXP - startXP) / range) * 100) 
    : 100;
    
  return {
    currentLevel,
    currentXP,
    nextLevelXP,
    progressPercent
  };
}

/**
 * Unlocks a specific achievement by ID, returns true if newly unlocked.
 */
export function unlockAchievement(id: string): boolean {
  const achievements = getAchievements();
  const ach = achievements.find(a => a.id === id);
  if (ach && !ach.unlocked) {
    ach.unlocked = true;
    ach.unlockedAt = new Date().toISOString();
    saveAchievements(achievements);
    return true;
  }
  return false;
}

/**
 * Scans activity stats, level, and streak high-water marks to unlock rewards.
 * Automatically awards XP bonuses for streak milestones (7-day and 30-day).
 * Returns list of newly unlocked achievement titles.
 */
export function checkAchievements(): string[] {
  const stats = getStats();
  const xpData = getXPData();
  const streakData = getStreakData();
  const achievements = getAchievements();
  
  const newUnlocks: string[] = [];
  let achievementsChanged = false;
  
  for (const ach of achievements) {
    if (ach.unlocked) continue;
    
    let shouldUnlock = false;
    let streakBonusXP = 0;
    
    if (ach.id === "FIRST_MISSION" && stats.missionsCompleted >= 1) {
      shouldUnlock = true;
    } else if (ach.id === "QUIZ_MASTER" && stats.quizzesPassed >= 10) {
      shouldUnlock = true;
    } else if (ach.id === "REVISION_WARRIOR" && stats.revisionsCompleted >= 25) {
      shouldUnlock = true;
    } else if (ach.id === "CONSISTENCY_STARTER" && streakData.longestStreak >= 3) {
      shouldUnlock = true;
    } else if (ach.id === "WEEKLY_CHAMPION" && streakData.longestStreak >= 7) {
      shouldUnlock = true;
      streakBonusXP = 50;
    } else if (ach.id === "MONTHLY_WARRIOR" && streakData.longestStreak >= 30) {
      shouldUnlock = true;
      streakBonusXP = 150;
    } else if (ach.id === "LEVEL_5" && xpData.currentLevel >= 5) {
      shouldUnlock = true;
    } else if (ach.id === "LEVEL_10" && xpData.currentLevel >= 10) {
      shouldUnlock = true;
    } else if (ach.id === "SIMULATION_MASTER") {
      let passes = 0;
      if (typeof window !== "undefined" && window.localStorage) {
        try {
          const sims = JSON.parse(window.localStorage.getItem("aptivon_exam_simulations") || "[]");
          passes = sims.filter((s: any) => s.passed && s.completedAt).length;
        } catch (e) {}
      }
      if (passes >= 5) {
        shouldUnlock = true;
      }
    }
    
    if (shouldUnlock) {
      ach.unlocked = true;
      ach.unlockedAt = new Date().toISOString();
      newUnlocks.push(ach.title);
      achievementsChanged = true;
      
      if (streakBonusXP > 0) {
        addXP(streakBonusXP);
      }
    }
  }
  
  if (achievementsChanged) {
    saveAchievements(achievements);
  }
  
  return newUnlocks;
}

/**
 * Returns the progress stats of achievements completion.
 */
export function getAchievementCompletion(): { unlocked: number; total: number; percentage: number } {
  const achievements = getAchievements();
  const total = achievements.length;
  const unlocked = achievements.filter(a => a.unlocked).length;
  const percentage = total > 0 ? Math.round((unlocked / total) * 100) : 0;
  
  return {
    unlocked,
    total,
    percentage
  };
}

/**
 * Returns the 3 most recently unlocked achievements.
 */
export function getRecentAchievements(): Achievement[] {
  const achievements = getAchievements();
  return achievements
    .filter(a => a.unlocked && a.unlockedAt)
    .sort((a, b) => new Date(b.unlockedAt!).getTime() - new Date(a.unlockedAt!).getTime())
    .slice(0, 3);
}

/**
 * Resets all gamification data in localStorage (primarily for testing).
 */
export function resetGamificationData(): void {
  if (typeof window === "undefined" || !window.localStorage) {
    return;
  }
  window.localStorage.removeItem(XP_DATA_KEY);
  window.localStorage.removeItem(ACHIEVEMENTS_KEY);
  window.localStorage.removeItem(STATS_KEY);
}
