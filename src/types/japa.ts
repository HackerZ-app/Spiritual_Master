export const BEADS_PER_ROUND = 108;
export const DEFAULT_DAILY_GOAL = 4;
export const MIN_DAILY_GOAL = 1;
export const MAX_DAILY_GOAL = 108;

export interface DailyHistoryEntry {
  date: string;
  completedRounds: number;
  partialBeads: number;
}

export interface JapaPersistedState {
  currentBeads: number;
  completedRoundsToday: number;
  dailyGoal: number;
  lastActiveDate: string;
  history: Record<string, DailyHistoryEntry>;
}

export interface BeadTapResult {
  roundCompleted: boolean;
  completedRoundsToday: number;
}
