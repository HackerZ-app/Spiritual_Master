export const BEADS_PER_ROUND = 108;
export const DEFAULT_DAILY_GOAL = 4;
export const MIN_DAILY_GOAL = 1;
export const MAX_DAILY_GOAL = 108;

export const POINTS_PER_ROUND = 10;
export const DAILY_GOAL_BONUS_POINTS = 25;

export interface DailyRecord {
  date: string; // "YYYY-MM-DD"
  roundsCompleted: number;
  dailyGoal: number; // default 4
  pointsEarned: number;
  goalMet: boolean; // true if roundsCompleted >= dailyGoal
}

export interface JapaPersistedState {
  currentBeads: number;
  completedRoundsToday: number;
  dailyGoal: number;
  lastActiveDate: string;
  isSadhanaPublic?: boolean;
  dailyRecords: Record<string, DailyRecord>;
}

export interface BeadTapResult {
  roundCompleted: boolean;
  completedRoundsToday: number;
  pointsEarnedToday: number;
  goalJustMet: boolean;
}

export interface SadhanaStats {
  currentStreak: number;
  longestStreak: number;
  totalPoints: number;
  totalRounds: number;
  daysGoalMet: number;
}
