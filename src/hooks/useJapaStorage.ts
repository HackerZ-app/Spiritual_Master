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
import { getLocalDateKey } from '@/utils/date';
import { buildDailyRecord, calculateSadhanaStats } from '@/utils/sadhana';

const STORAGE_KEY_V2 = '@japa/progress_v2';
const LEGACY_STORAGE_KEY_V1 = '@japa/progress_v1';
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function createInitialState(todayKey: string = getLocalDateKey()): JapaPersistedState {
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
  const todayKey = getLocalDateKey();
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
  incrementBead: () => BeadTapResult;
  undoBead: () => boolean;
  resetCurrentRound: () => void;
  setDailyGoal: (goal: number) => void;
  setSadhanaPublic: (isPublic: boolean) => void;
  resetAllLocalData: () => Promise<void>;
  mergeRemoteRecords: (mergedRecords: Record<string, DailyRecord>) => void;
}

const JapaStorageContext = createContext<UseJapaStorageReturn | null>(null);

function useJapaStorageInternal(): UseJapaStorageReturn {
  const [state, setState] = useState<JapaPersistedState>(() => createInitialState());
  const [isLoaded, setIsLoaded] = useState(false);

  const stateRef = useRef<JapaPersistedState>(state);
  const persistChainRef = useRef<Promise<void>>(Promise.resolve());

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
        const storedV2 = await AsyncStorage.getItem(STORAGE_KEY_V2);
        const storedJson = storedV2 ?? (await AsyncStorage.getItem(LEGACY_STORAGE_KEY_V1));
        const migratedFromV1 = !storedV2 && Boolean(storedJson);
        const todayKey = getLocalDateKey();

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

  // Re-check calendar day rollover when app returns from background
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState !== 'active' || !isLoaded) {
        return;
      }
      const todayKey = getLocalDateKey();
      const { nextState, rolledOver } = rolloverIfNeeded(stateRef.current, todayKey);
      if (rolledOver) {
        commitState(nextState);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [commitState, isLoaded]);

  const incrementBead = useCallback((): BeadTapResult => {
    const todayKey = getLocalDateKey();
    const { nextState: base } = rolloverIfNeeded(stateRef.current, todayKey);
    const prevRecord =
      base.dailyRecords[todayKey] ??
      buildDailyRecord(todayKey, base.completedRoundsToday, base.dailyGoal);

    const nextBeadCount = base.currentBeads + 1;
    if (nextBeadCount >= BEADS_PER_ROUND) {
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
  }, [commitState]);

  const undoBead = useCallback((): boolean => {
    const todayKey = getLocalDateKey();
    const { nextState: base, rolledOver } = rolloverIfNeeded(stateRef.current, todayKey);
    if (rolledOver) {
      commitState(base);
      return false;
    }

    if (base.currentBeads <= 0) {
      return false;
    }

    commitState({
      ...base,
      currentBeads: base.currentBeads - 1,
    });
    return true;
  }, [commitState]);

  const resetCurrentRound = useCallback(() => {
    const todayKey = getLocalDateKey();
    const { nextState: base } = rolloverIfNeeded(stateRef.current, todayKey);
    commitState({
      ...base,
      currentBeads: 0,
    });
  }, [commitState]);

  const setDailyGoal = useCallback(
    (goal: number) => {
      const todayKey = getLocalDateKey();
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
      const todayKey = getLocalDateKey();
      const { nextState: base } = rolloverIfNeeded(stateRef.current, todayKey);
      commitState({
        ...base,
        isSadhanaPublic: isPublic,
      });
    },
    [commitState]
  );

  const resetAllLocalData = useCallback(async () => {
    const todayKey = getLocalDateKey();
    const freshState = createInitialState(todayKey);
    stateRef.current = freshState;
    setState(freshState);
    try {
      await AsyncStorage.removeItem(LEGACY_STORAGE_KEY_V1);
      await AsyncStorage.setItem(STORAGE_KEY_V2, JSON.stringify(freshState));
    } catch (error) {
      console.warn('Failed to reset local Japa data:', error);
    }
  }, []);

  const mergeRemoteRecords = useCallback(
    (mergedRecords: Record<string, DailyRecord>) => {
      const todayKey = getLocalDateKey();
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
    incrementBead,
    undoBead,
    resetCurrentRound,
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
