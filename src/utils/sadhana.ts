import {
  DAILY_GOAL_BONUS_POINTS,
  DailyRecord,
  POINTS_PER_ROUND,
  SadhanaStats,
} from '@/types/japa';
import { diffDaysBetweenKeys } from '@/utils/date';
import {
  getPreviousSadhanaDateKey,
  getSadhanaDateKey,
} from '@/utils/sadhanaDay';

export type HeatmapLevel = 0 | 1 | 2 | 3 | 4;

/**
 * Computes points earned for a single day:
 * 10 pts per completed round + 25 bonus pts when dailyGoal is met.
 */
export function calculateDailyPoints(roundsCompleted: number, dailyGoal: number): number {
  const safeRounds = Math.max(0, Math.floor(roundsCompleted));
  const safeGoal = Math.max(1, Math.floor(dailyGoal));
  const roundPoints = safeRounds * POINTS_PER_ROUND;
  const bonusPoints = safeRounds >= safeGoal ? DAILY_GOAL_BONUS_POINTS : 0;
  return roundPoints + bonusPoints;
}

/**
 * Creates a normalized DailyRecord with derived goalMet and pointsEarned.
 */
export function buildDailyRecord(
  date: string,
  roundsCompleted: number,
  dailyGoal: number
): DailyRecord {
  const safeRounds = Math.max(0, Math.floor(roundsCompleted));
  const safeGoal = Math.max(1, Math.floor(dailyGoal));
  const goalMet = safeRounds >= safeGoal;

  return {
    date,
    roundsCompleted: safeRounds,
    dailyGoal: safeGoal,
    pointsEarned: calculateDailyPoints(safeRounds, safeGoal),
    goalMet,
  };
}

/**
 * Computes current streak, longest streak, and aggregate sadhana totals.
 * If today's goal is not yet met, the active streak is preserved from yesterday
 * so a practitioner's streak isn't reset mid-day before chanting.
 */
export function calculateSadhanaStats(
  dailyRecords: Record<string, DailyRecord>,
  todayKey: string = getSadhanaDateKey()
): SadhanaStats {
  let totalPoints = 0;
  let totalRounds = 0;
  let daysGoalMet = 0;
  const metDates: string[] = [];

  for (const record of Object.values(dailyRecords)) {
    totalPoints += record.pointsEarned;
    totalRounds += record.roundsCompleted;
    if (record.goalMet) {
      daysGoalMet += 1;
      metDates.push(record.date);
    }
  }

  // Current streak: start at today if goalMet, otherwise check yesterday (3 AM Sadhana day)
  let currentStreak = 0;
  const todayMet = dailyRecords[todayKey]?.goalMet === true;
  let cursor = todayMet ? todayKey : getPreviousSadhanaDateKey(todayKey);

  while (dailyRecords[cursor]?.goalMet === true) {
    currentStreak += 1;
    cursor = getPreviousSadhanaDateKey(cursor);
  }

  // Longest streak across all recorded dates
  metDates.sort();
  let longestStreak = 0;
  let runningStreak = 0;
  let prevDate: string | null = null;

  for (const dateKey of metDates) {
    if (prevDate !== null && diffDaysBetweenKeys(prevDate, dateKey) === 1) {
      runningStreak += 1;
    } else {
      runningStreak = 1;
    }
    if (runningStreak > longestStreak) {
      longestStreak = runningStreak;
    }
    prevDate = dateKey;
  }

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
    totalPoints,
    totalRounds,
    daysGoalMet,
  };
}

/**
 * Maps a day's record to a 0-4 heatmap intensity level.
 */
export function getHeatmapIntensity(
  record: DailyRecord | undefined,
  fallbackGoal: number
): HeatmapLevel {
  if (!record || record.roundsCompleted <= 0) {
    return 0;
  }

  const goal = Math.max(1, record.dailyGoal || fallbackGoal);
  const rounds = record.roundsCompleted;

  if (rounds < goal * 0.5) {
    return 1;
  }
  if (rounds < goal) {
    return 2;
  }
  if (rounds >= Math.ceil(goal * 1.5) && rounds > goal) {
    return 4;
  }
  return 3;
}
