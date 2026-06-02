export interface RevisionItem {
  topic: string;
  subject: string;
  mastery: number;
  priority: "high" | "medium" | "low";
  reviewDate: string; // YYYY-MM-DD
  daysUntilReview: number;
  lastReviewedAt?: string; // YYYY-MM-DD
  reviewCount?: number;
}

export interface RevisionQueue {
  items: RevisionItem[];
  totalDueToday: number;
}

const STORAGE_KEY = "aptivon_revision_queue";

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
 * Calculates days difference between two YYYY-MM-DD date strings (b - a).
 */
export function daysBetween(dateStrA: string, dateStrB: string): number {
  const [yA, mA, dA] = dateStrA.split('-').map(Number);
  const [yB, mB, dB] = dateStrB.split('-').map(Number);
  const dateA = new Date(yA, mA - 1, dA);
  const dateB = new Date(yB, mB - 1, dB);
  const diffTime = dateB.getTime() - dateA.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Loads all revision items directly from localStorage.
 */
function loadQueue(): RevisionItem[] {
  if (typeof window === "undefined" || !window.localStorage) {
    return [];
  }
  try {
    const data = window.localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to parse revision queue from localStorage:", e);
    return [];
  }
}

/**
 * Saves all revision items back to localStorage.
 */
function saveQueue(queue: RevisionItem[]): void {
  if (typeof window === "undefined" || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
  } catch (e) {
    console.error("Failed to save revision queue to localStorage:", e);
  }
}

/**
 * Schedule a new revision item based on topic, subject, and mastery score.
 */
export function scheduleRevision(topic: string, subject: string, mastery: number): RevisionItem {
  let priority: "high" | "medium" | "low" = "low";
  let days = 14;

  if (mastery < 40) {
    priority = "high";
    days = 1;
  } else if (mastery <= 59) {
    priority = "medium";
    days = 3;
  } else if (mastery <= 79) {
    priority = "low";
    days = 7;
  } else {
    priority = "low";
    days = 14;
  }

  const today = getTodayString();
  const reviewDate = addDays(today, days);

  return {
    topic,
    subject,
    mastery,
    priority,
    reviewDate,
    daysUntilReview: days,
    reviewCount: 0
  };
}

/**
 * Persists revision schedule to localStorage. If it already exists, updates it.
 */
export function saveRevisionItem(item: RevisionItem): void {
  const queue = loadQueue();
  const existingIndex = queue.findIndex(
    x => x.topic.trim().toLowerCase() === item.topic.trim().toLowerCase()
  );

  if (existingIndex !== -1) {
    const existing = queue[existingIndex];
    queue[existingIndex] = {
      ...item,
      reviewCount: (item.reviewCount !== undefined && item.reviewCount > 0)
        ? item.reviewCount
        : (existing.reviewCount || 0),
      lastReviewedAt: item.lastReviewedAt || existing.lastReviewedAt
    };
  } else {
    queue.push({
      ...item,
      reviewCount: item.reviewCount ?? 0
    });
  }

  saveQueue(queue);
}

/**
 * Retrieves all revision items, sorted by due status, priority, and lowest mastery.
 */
export function getRevisionQueue(): RevisionItem[] {
  const queue = loadQueue();
  const today = getTodayString();

  return queue.map(item => ({
    ...item,
    daysUntilReview: daysBetween(today, item.reviewDate)
  })).sort((a, b) => {
    const aDue = a.reviewDate <= today ? 1 : 0;
    const bDue = b.reviewDate <= today ? 1 : 0;
    
    // 1. Due today/overdue first
    if (aDue !== bDue) {
      return bDue - aDue;
    }

    // 2. High priority first
    const priorityWeight = { high: 3, medium: 2, low: 1 };
    const pA = priorityWeight[a.priority] || 1;
    const pB = priorityWeight[b.priority] || 1;
    if (pA !== pB) {
      return pB - pA;
    }

    // 3. Lowest mastery first
    return a.mastery - b.mastery;
  });
}

/**
 * Returns only the revision items that are due today or overdue.
 */
export function getTodaysRevisionQueue(): RevisionItem[] {
  const today = getTodayString();
  return getRevisionQueue().filter(item => item.reviewDate <= today);
}

/**
 * Returns only the revision items that are strictly overdue (reviewDate < today).
 */
export function getOverdueRevisionQueue(): RevisionItem[] {
  const today = getTodayString();
  const queue = loadQueue();

  return queue
    .map(item => ({
      ...item,
      daysUntilReview: daysBetween(today, item.reviewDate)
    }))
    .filter(item => item.reviewDate < today)
    .sort((a, b) => {
      // 1. Most overdue first (oldest reviewDate first)
      if (a.reviewDate < b.reviewDate) return -1;
      if (a.reviewDate > b.reviewDate) return 1;
      
      // 2. Lowest mastery first
      return a.mastery - b.mastery;
    });
}

/**
 * Marks a topic revision as completed. Recalculates next review date.
 */
export function completeRevision(topic: string): void {
  const queue = loadQueue();
  const index = queue.findIndex(
    x => x.topic.trim().toLowerCase() === topic.trim().toLowerCase()
  );
  if (index === -1) return;

  const item = queue[index];
  
  // Directly load latest mastery score from masteryRecords key to prevent ESM circular imports
  let currentMastery = item.mastery;
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      const data = window.localStorage.getItem("aptivon_mastery_records");
      if (data) {
        const records = JSON.parse(data);
        const key = topic.trim().toLowerCase();
        if (records[key] && typeof records[key].masteryScore === "number") {
          currentMastery = records[key].masteryScore;
        }
      }
    } catch (e) {
      console.warn("Failed to read latest mastery score inside completeRevision:", e);
    }
  }

  // Recalculate review interval
  let days = 14;
  let priority: "high" | "medium" | "low" = "low";

  if (currentMastery < 40) {
    priority = "high";
    days = 1;
  } else if (currentMastery <= 59) {
    priority = "medium";
    days = 3;
  } else if (currentMastery <= 79) {
    priority = "low";
    days = 7;
  } else {
    priority = "low";
    days = 14;
  }

  const today = getTodayString();
  const nextReviewDate = addDays(today, days);

  queue[index] = {
    ...item,
    mastery: currentMastery,
    priority,
    reviewDate: nextReviewDate,
    daysUntilReview: days,
    lastReviewedAt: today,
    reviewCount: (item.reviewCount || 0) + 1
  };

  saveQueue(queue);
}

/**
 * Compiles statistic numbers for the scheduled revision items.
 */
export function getRevisionStats() {
  const queue = loadQueue();
  const today = getTodayString();
  const dueToday = queue.filter(item => item.reviewDate <= today).length;
  const totalScheduled = queue.length;
  const highPriority = queue.filter(item => item.priority === "high").length;

  return {
    dueToday,
    totalScheduled,
    highPriority
  };
}
