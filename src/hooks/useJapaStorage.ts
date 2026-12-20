import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';

import {
  BEADS_PER_ROUND,
  BeadTapResult,
  DEFAULT_DAILY_GOAL,
  DailyRecord,
  JapaPersistedState,
  MAX_DAILY_GOAL,
  MIN_DAILY_GOAL,
  SadhanaStats,
} from '@/types/japa';
import { buildDailyRecord, calculateSadhanaStats } from '@/utils/sadhana';
import {
  getMsUntilNextSadhanaRollover,
  getSadhanaDateKey,
} from '@/utils/sadhanaDay';

const STORAGE_KEY_V2 = '@japa/progress_v2';
const LEGACY_STORAGE_KEY_V1 = '@japa/progress_v1';
const LAST_ROUND_SECONDS_KEY = '@japa/last_round_seconds_v1';
const ROUND_DURATIONS_HISTORY_KEY = '@japa/round_durations_history_v1';
const MAX_ROUND_DURATION_HISTORY = 50;
const INACTIVITY_PAUSE_MS = 25_000;
const COMPLETED_BANNER_DURATION_MS = 6_000;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface CompletedRoundBanner {
  durationSec: number;
  avgSec: number | null;
}

export interface RoundCompletionEvent {
  seq: number;
  completedAtIso: string;
  durationSec: number;
}

function sanitizeDurationHistory(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is number =>
        typeof item === 'number' && Number.isFinite(item) && item > 0
    )
    .map((sec) => Math.round(sec))
    .slice(-MAX_ROUND_DURATION_HISTORY);
}

function sanitizeLastRoundSeconds(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return Math.round(raw);
  }
  return null;
}

function computeAverageSeconds(history: number[]): number | null {
  if (history.length === 0) return null;
  const total = history.reduce((sum, sec) => sum + sec, 0);
  return Math.round(total / history.length);
}

function createInitialState(todayKey: string = getSadhanaDateKey()): JapaPersistedState {
  return {
    currentBeads: 0,
    completedRoundsToday: 0,
    dailyGoal: DEFAULT_DAILY_GOAL,
    lastActiveDate: todayKey,
    isSadhanaPublic: false,
    dailyRecords: {},
  };
}

function clampGoal(goal: number): number {
  if (!Number.isFinite(goal)) return DEFAULT_DAILY_GOAL;
  return Math.min(MAX_DAILY_GOAL, Math.max(MIN_DAILY_GOAL, Math.round(goal)));
}

function sanitizeDailyRecords(
  rawRecords: unknown,
  fallbackGoal: number
): Record<string, DailyRecord> {
  if (!rawRecords || typeof rawRecords !== 'object') {
    return {};
  }

  const sanitized: Record<string, DailyRecord> = {};
  for (const [key, value] of Object.entries(rawRecords as Record<string, unknown>)) {
    if (!value || typeof value !== 'object') continue;
    const entry = value as Record<string, unknown>;
    const dateKey =
      typeof entry.date === 'string' && ISO_DATE_RE.test(entry.date) ? entry.date : key;
    if (!ISO_DATE_RE.test(dateKey)) continue;

    // Support both Phase 2 (`roundsCompleted`) and legacy Phase 1 (`completedRounds`)
    const rawRounds =
      typeof entry.roundsCompleted === 'number'
        ? entry.roundsCompleted
        : typeof entry.completedRounds === 'number'
          ? entry.completedRounds
          : 0;

    const roundsCompleted = Number.isFinite(rawRounds)
      ? Math.max(0, Math.floor(rawRounds))
      : 0;
    const recordGoal =
      typeof entry.dailyGoal === 'number' ? clampGoal(entry.dailyGoal) : fallbackGoal;

    if (roundsCompleted > 0 || typeof entry.roundsCompleted === 'number') {
      sanitized[dateKey] = buildDailyRecord(dateKey, roundsCompleted, recordGoal);
    }
  }

  return sanitized;
}

function sanitizeState(raw: unknown): JapaPersistedState {
  const todayKey = getSadhanaDateKey();
  if (!raw || typeof raw !== 'object') {
    return createInitialState(todayKey);
  }

  const parsed = raw as Record<string, unknown>;
  const currentBeads =
    typeof parsed.currentBeads === 'number' && Number.isFinite(parsed.currentBeads)
      ? Math.min(BEADS_PER_ROUND - 1, Math.max(0, Math.floor(parsed.currentBeads)))
      : 0;
  const completedRoundsToday =
    typeof parsed.completedRoundsToday === 'number' &&
      Number.isFinite(parsed.completedRoundsToday)
      ? Math.max(0, Math.floor(parsed.completedRoundsToday))
      : 0;
  const dailyGoal =
    typeof parsed.dailyGoal === 'number' ? clampGoal(parsed.dailyGoal) : DEFAULT_DAILY_GOAL;
  const lastActiveDate =
    typeof parsed.lastActiveDate === 'string' && ISO_DATE_RE.test(parsed.lastActiveDate)
      ? parsed.lastActiveDate
      : todayKey;

  const rawRecords = parsed.dailyRecords ?? parsed.history;
  const dailyRecords = sanitizeDailyRecords(rawRecords, dailyGoal);

  if (completedRoundsToday > 0 && !dailyRecords[lastActiveDate]) {
    dailyRecords[lastActiveDate] = buildDailyRecord(
      lastActiveDate,
      completedRoundsToday,
      dailyGoal
    );
  }

  return {
    currentBeads,
    completedRoundsToday,
    dailyGoal,
    lastActiveDate,
    isSadhanaPublic: typeof parsed.isSadhanaPublic === 'boolean' ? parsed.isSadhanaPublic : false,
    dailyRecords,
  };
}

/**
 * If the stored date is earlier than today, ensure that day's record is archived
 * in dailyRecords and reset today's round/bead counters to 0.
 */
function rolloverIfNeeded(
  prev: JapaPersistedState,
  todayKey: string
): { nextState: JapaPersistedState; rolledOver: boolean } {
  if (prev.lastActiveDate === todayKey) {
    return { nextState: prev, rolledOver: false };
  }

  const nextRecords: Record<string, DailyRecord> = { ...prev.dailyRecords };
  if (prev.completedRoundsToday > 0 || nextRecords[prev.lastActiveDate]) {
    nextRecords[prev.lastActiveDate] = buildDailyRecord(
      prev.lastActiveDate,
      prev.completedRoundsToday,
      prev.dailyGoal
    );
  }

  const existingToday = nextRecords[todayKey];

  return {
    rolledOver: true,
    nextState: {
      ...prev,
      currentBeads: 0,
      completedRoundsToday: existingToday ? existingToday.roundsCompleted : 0,
      lastActiveDate: todayKey,
      dailyRecords: nextRecords,
    },
  };
}

export interface UseJapaStorageReturn {
  isLoaded: boolean;
  currentBeads: number;
  completedRoundsToday: number;
  dailyGoal: number;
  lastActiveDate: string;
  isSadhanaPublic: boolean;
  dailyRecords: Record<string, DailyRecord>;
  todayRecord: DailyRecord;
  stats: SadhanaStats;
  elapsedSeconds: number;
  isTimerRunning: boolean;
  isTimerPaused: boolean;
  lastRoundSeconds: number | null;
  roundDurationsHistory: number[];
  avgRoundSeconds: number | null;
  completedRoundBanner: CompletedRoundBanner | null;
  lastRoundCompletion: RoundCompletionEvent | null;
  incrementBead: () => BeadTapResult;
  undoBead: () => boolean;
  resetCurrentRound: () => void;
  toggleTimerPause: () => void;
  resetRoundTimer: () => void;
  setDailyGoal: (goal: number) => void;
  setSadhanaPublic: (isPublic: boolean) => void;
  resetAllLocalData: () => Promise<void>;
  mergeRemoteRecords: (mergedRecords: Record<string, DailyRecord>) => void;
}

const JapaStorageContext = createContext<UseJapaStorageReturn | null>(null);

function useJapaStorageInternal(): UseJapaStorageReturn {
  const [state, setState] = useState<JapaPersistedState>(() => createInitialState());
  const [isLoaded, setIsLoaded] = useState(false);

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const [lastRoundSeconds, setLastRoundSeconds] = useState<number | null>(null);
  const [roundDurationsHistory, setRoundDurationsHistory] = useState<number[]>([]);
  const [completedRoundBanner, setCompletedRoundBanner] =
    useState<CompletedRoundBanner | null>(null);
  const [lastRoundCompletion, setLastRoundCompletion] =
    useState<RoundCompletionEvent | null>(null);

  const stateRef = useRef<JapaPersistedState>(state);
  const persistChainRef = useRef<Promise<void>>(Promise.resolve());
  const accumulatedMsRef = useRef(0);
  const segmentStartMsRef = useRef<number | null>(null);
  const lastBeadTapMsRef = useRef<number | null>(null);
  const isTimerRunningRef = useRef(false);
  const isTimerPausedRef = useRef(false);
  const historyRef = useRef<number[]>([]);
  const bannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const completionSeqRef = useRef(0);

  const getCurrentElapsedMs = useCallback(() => {
    const activeMs =
      segmentStartMsRef.current !== null
        ? Math.max(0, Date.now() - segmentStartMsRef.current)
        : 0;
    return accumulatedMsRef.current + activeMs;
  }, []);

  const pauseTimer = useCallback(() => {
    if (!isTimerRunningRef.current) return;
    const totalMs = getCurrentElapsedMs();
    accumulatedMsRef.current = totalMs;
    segmentStartMsRef.current = null;
    isTimerRunningRef.current = false;
    isTimerPausedRef.current = true;
    setElapsedSeconds(Math.floor(totalMs / 1000));
    setIsTimerRunning(false);
    setIsTimerPaused(true);
  }, [getCurrentElapsedMs]);

  const startOrResumeTimer = useCallback((freshStart: boolean) => {
    const now = Date.now();
    if (freshStart) {
      accumulatedMsRef.current = 0;
      setElapsedSeconds(0);
    }
    segmentStartMsRef.current = now;
    lastBeadTapMsRef.current = now;
    isTimerRunningRef.current = true;
    isTimerPausedRef.current = false;
    setIsTimerRunning(true);
    setIsTimerPaused(false);
  }, []);

  const resetRoundTimer = useCallback(() => {
    accumulatedMsRef.current = 0;
    segmentStartMsRef.current = null;
    lastBeadTapMsRef.current = null;
    isTimerRunningRef.current = false;
    isTimerPausedRef.current = false;
    setElapsedSeconds(0);
    setIsTimerRunning(false);
    setIsTimerPaused(false);
    if (bannerTimerRef.current) {
      clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = null;
    }
    setCompletedRoundBanner(null);
  }, []);

  const toggleTimerPause = useCallback(() => {
    if (isTimerRunningRef.current) {
      pauseTimer();
      return;
    }
    if (stateRef.current.currentBeads > 0 || accumulatedMsRef.current > 0) {
      startOrResumeTimer(false);
    }
  }, [pauseTimer, startOrResumeTimer]);

  useEffect(() => {
    return () => {
      if (bannerTimerRef.current) {
        clearTimeout(bannerTimerRef.current);
      }
    };
  }, []);

  const enqueuePersist = useCallback((nextState: JapaPersistedState) => {
    const serialized = JSON.stringify(nextState);
    persistChainRef.current = persistChainRef.current
      .then(() => AsyncStorage.setItem(STORAGE_KEY_V2, serialized))
      .catch((error) => {
        console.warn('Failed to persist Japa progress:', error);
      });
  }, []);

  const commitState = useCallback(
    (nextState: JapaPersistedState) => {
      stateRef.current = nextState;
      setState(nextState);
      enqueuePersist(nextState);
    },
    [enqueuePersist]
  );

  // Initial hydration from AsyncStorage (with v1 -> v2 migration) + date rollover check
  useEffect(() => {
    let isMounted = true;

    async function hydrate() {
      try {
        const [storedV2, storedLastRound, storedHistory] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY_V2),
          AsyncStorage.getItem(LAST_ROUND_SECONDS_KEY),
          AsyncStorage.getItem(ROUND_DURATIONS_HISTORY_KEY),
        ]);
        const storedJson = storedV2 ?? (await AsyncStorage.getItem(LEGACY_STORAGE_KEY_V1));
        const migratedFromV1 = !storedV2 && Boolean(storedJson);
        const todayKey = getSadhanaDateKey();

        if (isMounted) {
          if (storedLastRound) {
            const parsedLast = sanitizeLastRoundSeconds(JSON.parse(storedLastRound));
            setLastRoundSeconds(parsedLast);
          }
          if (storedHistory) {
            const parsedHistory = sanitizeDurationHistory(JSON.parse(storedHistory));
            historyRef.current = parsedHistory;
            setRoundDurationsHistory(parsedHistory);
          }
        }

        if (!storedJson) {
          const initial = createInitialState(todayKey);
          if (isMounted) {
            stateRef.current = initial;
            setState(initial);
            enqueuePersist(initial);
          }
          return;
        }

        const sanitized = sanitizeState(JSON.parse(storedJson));
        const { nextState, rolledOver } = rolloverIfNeeded(sanitized, todayKey);

        if (isMounted) {
          stateRef.current = nextState;
          setState(nextState);
          if (rolledOver || migratedFromV1) {
            enqueuePersist(nextState);
          }
        }
      } catch (error) {
        console.warn('Failed to load Japa progress:', error);
        if (isMounted) {
          const fallback = createInitialState();
          stateRef.current = fallback;
          setState(fallback);
        }
      } finally {
        if (isMounted) {
          setIsLoaded(true);
        }
      }
    }

    hydrate();

    return () => {
      isMounted = false;
    };
  }, [enqueuePersist]);

  // Tick elapsed seconds & auto-pause after 25s of inactivity
  useEffect(() => {
    if (!isTimerRunning) return;

    const intervalId = setInterval(() => {
      if (
        lastBeadTapMsRef.current !== null &&
        Date.now() - lastBeadTapMsRef.current >= INACTIVITY_PAUSE_MS
      ) {
        pauseTimer();
        return;
      }
      setElapsedSeconds(Math.floor(getCurrentElapsedMs() / 1000));
    }, 500);

    return () => {
      clearInterval(intervalId);
    };
  }, [getCurrentElapsedMs, isTimerRunning, pauseTimer]);

  // Auto-pause when backgrounded/inactive and check Sadhana day (3 AM) rollover on return
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'background' || nextAppState === 'inactive') {
        pauseTimer();
        return;
      }
      if (nextAppState !== 'active' || !isLoaded) {
        return;
      }
      const todayKey = getSadhanaDateKey();
      const { nextState, rolledOver } = rolloverIfNeeded(stateRef.current, todayKey);
      if (rolledOver) {
        commitState(nextState);
        resetRoundTimer();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [commitState, isLoaded, pauseTimer, resetRoundTimer]);

  // Automatic Sadhana day rollover if the app stays open across 3:00 AM local time
  useEffect(() => {
    if (!isLoaded) return;

    const msUntilRollover = getMsUntilNextSadhanaRollover();
    const timerId = setTimeout(() => {
      const todayKey = getSadhanaDateKey();
      const { nextState, rolledOver } = rolloverIfNeeded(
        stateRef.current,
        todayKey
      );
      if (rolledOver) {
        commitState(nextState);
        resetRoundTimer();
      }
    }, msUntilRollover);

    return () => {
      clearTimeout(timerId);
    };
  }, [commitState, isLoaded, resetRoundTimer, state.lastActiveDate]);

  const incrementBead = useCallback((): BeadTapResult => {
    const todayKey = getSadhanaDateKey();
    const { nextState: base } = rolloverIfNeeded(stateRef.current, todayKey);
    const prevRecord =
      base.dailyRecords[todayKey] ??
      buildDailyRecord(todayKey, base.completedRoundsToday, base.dailyGoal);

    const nextBeadCount = base.currentBeads + 1;
    if (nextBeadCount >= BEADS_PER_ROUND) {
      const durationSec = Math.max(1, Math.round(getCurrentElapsedMs() / 1000));
      accumulatedMsRef.current = 0;
      segmentStartMsRef.current = null;
      lastBeadTapMsRef.current = null;
      isTimerRunningRef.current = false;
      isTimerPausedRef.current = false;
      setIsTimerRunning(false);
      setIsTimerPaused(false);
      setElapsedSeconds(durationSec);

      const nextHistory = [...historyRef.current, durationSec].slice(
        -MAX_ROUND_DURATION_HISTORY
      );
      historyRef.current = nextHistory;
      setLastRoundSeconds(durationSec);
      setRoundDurationsHistory(nextHistory);

      const nextAvgSec = computeAverageSeconds(nextHistory);
      if (bannerTimerRef.current) {
        clearTimeout(bannerTimerRef.current);
      }
      setCompletedRoundBanner({ durationSec, avgSec: nextAvgSec });
      completionSeqRef.current += 1;
      setLastRoundCompletion({
        seq: completionSeqRef.current,
        completedAtIso: new Date().toISOString(),
        durationSec,
      });
      bannerTimerRef.current = setTimeout(() => {
        setCompletedRoundBanner(null);
        bannerTimerRef.current = null;
      }, COMPLETED_BANNER_DURATION_MS);

      AsyncStorage.setItem(LAST_ROUND_SECONDS_KEY, JSON.stringify(durationSec)).catch(
        (error) => console.warn('Failed to persist last round duration:', error)
      );
      AsyncStorage.setItem(
        ROUND_DURATIONS_HISTORY_KEY,
        JSON.stringify(nextHistory)
      ).catch((error) => console.warn('Failed to persist round duration history:', error));

      const nextRounds = base.completedRoundsToday + 1;
      const nextRecord = buildDailyRecord(todayKey, nextRounds, base.dailyGoal);
      const updated: JapaPersistedState = {
        ...base,
        currentBeads: 0,
        completedRoundsToday: nextRounds,
        dailyRecords: {
          ...base.dailyRecords,
          [todayKey]: nextRecord,
        },
      };
      commitState(updated);
      return {
        roundCompleted: true,
        completedRoundsToday: nextRounds,
        pointsEarnedToday: nextRecord.pointsEarned,
        goalJustMet: !prevRecord.goalMet && nextRecord.goalMet,
      };
    }

    if (base.currentBeads === 0) {
      startOrResumeTimer(true);
    } else if (!isTimerRunningRef.current) {
      startOrResumeTimer(false);
    } else {
      lastBeadTapMsRef.current = Date.now();
    }

    const updated: JapaPersistedState = {
      ...base,
      currentBeads: nextBeadCount,
    };
    commitState(updated);
    return {
      roundCompleted: false,
      completedRoundsToday: base.completedRoundsToday,
      pointsEarnedToday: prevRecord.pointsEarned,
      goalJustMet: false,
    };
  }, [commitState, getCurrentElapsedMs, startOrResumeTimer]);

  const undoBead = useCallback((): boolean => {
    const todayKey = getSadhanaDateKey();
    const { nextState: base, rolledOver } = rolloverIfNeeded(stateRef.current, todayKey);
    if (rolledOver) {
      commitState(base);
      resetRoundTimer();
      return false;
    }

    if (base.currentBeads <= 0) {
      return false;
    }

    const nextBeads = base.currentBeads - 1;
    if (nextBeads === 0) {
      resetRoundTimer();
    } else if (isTimerRunningRef.current) {
      lastBeadTapMsRef.current = Date.now();
    }

    commitState({
      ...base,
      currentBeads: nextBeads,
    });
    return true;
  }, [commitState, resetRoundTimer]);

  const resetCurrentRound = useCallback(() => {
    const todayKey = getSadhanaDateKey();
    const { nextState: base } = rolloverIfNeeded(stateRef.current, todayKey);
    resetRoundTimer();
    commitState({
      ...base,
      currentBeads: 0,
    });
  }, [commitState, resetRoundTimer]);

  const setDailyGoal = useCallback(
    (goal: number) => {
      const todayKey = getSadhanaDateKey();
      const { nextState: base } = rolloverIfNeeded(stateRef.current, todayKey);
      const clampedGoal = clampGoal(goal);
      const nextRecords = { ...base.dailyRecords };

      if (base.completedRoundsToday > 0 || nextRecords[todayKey]) {
        nextRecords[todayKey] = buildDailyRecord(
          todayKey,
          base.completedRoundsToday,
          clampedGoal
        );
      }

      commitState({
        ...base,
        dailyGoal: clampedGoal,
        dailyRecords: nextRecords,
      });
    },
    [commitState]
  );

  const setSadhanaPublic = useCallback(
    (isPublic: boolean) => {
      const todayKey = getSadhanaDateKey();
      const { nextState: base } = rolloverIfNeeded(stateRef.current, todayKey);
      commitState({
        ...base,
        isSadhanaPublic: isPublic,
      });
    },
    [commitState]
  );

  const resetAllLocalData = useCallback(async () => {
    const todayKey = getSadhanaDateKey();
    const freshState = createInitialState(todayKey);
    stateRef.current = freshState;
    setState(freshState);
    resetRoundTimer();
    historyRef.current = [];
    setLastRoundSeconds(null);
    setRoundDurationsHistory([]);
    setLastRoundCompletion(null);
    try {
      await AsyncStorage.removeItem(LEGACY_STORAGE_KEY_V1);
      await AsyncStorage.removeItem(LAST_ROUND_SECONDS_KEY);
      await AsyncStorage.removeItem(ROUND_DURATIONS_HISTORY_KEY);
      await AsyncStorage.setItem(STORAGE_KEY_V2, JSON.stringify(freshState));
    } catch (error) {
      console.warn('Failed to reset local Japa data:', error);
    }
  }, [resetRoundTimer]);

  const mergeRemoteRecords = useCallback(
    (mergedRecords: Record<string, DailyRecord>) => {
      const todayKey = getSadhanaDateKey();
      const { nextState: base } = rolloverIfNeeded(stateRef.current, todayKey);
      const todayMerged = mergedRecords[todayKey];
      const nextCompletedToday = todayMerged
        ? Math.max(base.completedRoundsToday, todayMerged.roundsCompleted)
        : base.completedRoundsToday;

      commitState({
        ...base,
        completedRoundsToday: nextCompletedToday,
        dailyRecords: mergedRecords,
      });
    },
    [commitState]
  );

  const todayRecord = useMemo(
    () =>
      state.dailyRecords[state.lastActiveDate] ??
      buildDailyRecord(state.lastActiveDate, state.completedRoundsToday, state.dailyGoal),
    [state.completedRoundsToday, state.dailyGoal, state.dailyRecords, state.lastActiveDate]
  );

  const stats = useMemo(
    () => calculateSadhanaStats(state.dailyRecords, state.lastActiveDate),
    [state.dailyRecords, state.lastActiveDate]
  );

  const avgRoundSeconds = useMemo(
    () => computeAverageSeconds(roundDurationsHistory),
    [roundDurationsHistory]
  );

  return {
    isLoaded,
    currentBeads: state.currentBeads,
    completedRoundsToday: state.completedRoundsToday,
    dailyGoal: state.dailyGoal,
    lastActiveDate: state.lastActiveDate,
    isSadhanaPublic: Boolean(state.isSadhanaPublic),
    dailyRecords: state.dailyRecords,
    todayRecord,
    stats,
    elapsedSeconds,
    isTimerRunning,
    isTimerPaused,
    lastRoundSeconds,
    roundDurationsHistory,
    avgRoundSeconds,
    completedRoundBanner,
    lastRoundCompletion,
    incrementBead,
    undoBead,
    resetCurrentRound,
    toggleTimerPause,
    resetRoundTimer,
    setDailyGoal,
    setSadhanaPublic,
    resetAllLocalData,
    mergeRemoteRecords,
  };
}

export function JapaStorageProvider({ children }: { children: React.ReactNode }) {
  const value = useJapaStorageInternal();
  return React.createElement(JapaStorageContext.Provider, { value }, children);
}

export function useJapaStorage(): UseJapaStorageReturn {
  const ctx = useContext(JapaStorageContext);
  if (!ctx) {
    throw new Error('useJapaStorage must be used within a JapaStorageProvider');
  }
  return ctx;
}
