import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import {
  BEADS_PER_ROUND,
  BeadTapResult,
  DEFAULT_DAILY_GOAL,
  DailyHistoryEntry,
  JapaPersistedState,
  MAX_DAILY_GOAL,
  MIN_DAILY_GOAL,
} from '@/types/japa';
import { getLocalDateKey } from '@/utils/date';

const STORAGE_KEY = '@japa/progress_v1';

function createInitialState(todayKey: string = getLocalDateKey()): JapaPersistedState {
  return {
    currentBeads: 0,
    completedRoundsToday: 0,
    dailyGoal: DEFAULT_DAILY_GOAL,
    lastActiveDate: todayKey,
    history: {},
  };
}

function clampGoal(goal: number): number {
  if (!Number.isFinite(goal)) return DEFAULT_DAILY_GOAL;
  return Math.min(MAX_DAILY_GOAL, Math.max(MIN_DAILY_GOAL, Math.round(goal)));
}

function sanitizeHistory(rawHistory: unknown): Record<string, DailyHistoryEntry> {
  if (!rawHistory || typeof rawHistory !== 'object') {
    return {};
  }

  const sanitized: Record<string, DailyHistoryEntry> = {};
  for (const [key, value] of Object.entries(rawHistory as Record<string, unknown>)) {
    if (!value || typeof value !== 'object') continue;
    const entry = value as Partial<DailyHistoryEntry>;
    const completedRounds =
      typeof entry.completedRounds === 'number' && Number.isFinite(entry.completedRounds)
        ? Math.max(0, Math.floor(entry.completedRounds))
        : 0;
    const partialBeads =
      typeof entry.partialBeads === 'number' && Number.isFinite(entry.partialBeads)
        ? Math.min(BEADS_PER_ROUND - 1, Math.max(0, Math.floor(entry.partialBeads)))
        : 0;

    sanitized[key] = {
      date: typeof entry.date === 'string' ? entry.date : key,
      completedRounds,
      partialBeads,
    };
  }
  return sanitized;
}

function sanitizeState(raw: unknown): JapaPersistedState {
  const todayKey = getLocalDateKey();
  if (!raw || typeof raw !== 'object') {
    return createInitialState(todayKey);
  }

  const parsed = raw as Partial<JapaPersistedState>;
  const currentBeads =
    typeof parsed.currentBeads === 'number' && Number.isFinite(parsed.currentBeads)
      ? Math.min(BEADS_PER_ROUND - 1, Math.max(0, Math.floor(parsed.currentBeads)))
      : 0;
  const completedRoundsToday =
    typeof parsed.completedRoundsToday === 'number' && Number.isFinite(parsed.completedRoundsToday)
      ? Math.max(0, Math.floor(parsed.completedRoundsToday))
      : 0;
  const dailyGoal =
    typeof parsed.dailyGoal === 'number' ? clampGoal(parsed.dailyGoal) : DEFAULT_DAILY_GOAL;
  const lastActiveDate =
    typeof parsed.lastActiveDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.lastActiveDate)
      ? parsed.lastActiveDate
      : todayKey;

  return {
    currentBeads,
    completedRoundsToday,
    dailyGoal,
    lastActiveDate,
    history: sanitizeHistory(parsed.history),
  };
}

/**
 * If the stored date is earlier than today, archive that day's totals into history
 * and reset today's round/bead counters to 0.
 */
function rolloverIfNeeded(
  prev: JapaPersistedState,
  todayKey: string
): { nextState: JapaPersistedState; rolledOver: boolean } {
  if (prev.lastActiveDate === todayKey) {
    return { nextState: prev, rolledOver: false };
  }

  const nextHistory: Record<string, DailyHistoryEntry> = {
    ...prev.history,
    [prev.lastActiveDate]: {
      date: prev.lastActiveDate,
      completedRounds: prev.completedRoundsToday,
      partialBeads: prev.currentBeads,
    },
  };

  return {
    rolledOver: true,
    nextState: {
      ...prev,
      currentBeads: 0,
      completedRoundsToday: 0,
      lastActiveDate: todayKey,
      history: nextHistory,
    },
  };
}

export interface UseJapaStorageReturn {
  isLoaded: boolean;
  currentBeads: number;
  completedRoundsToday: number;
  dailyGoal: number;
  lastActiveDate: string;
  history: Record<string, DailyHistoryEntry>;
  incrementBead: () => BeadTapResult;
  undoBead: () => boolean;
  resetCurrentRound: () => void;
  setDailyGoal: (goal: number) => void;
}

export function useJapaStorage(): UseJapaStorageReturn {
  const [state, setState] = useState<JapaPersistedState>(() => createInitialState());
  const [isLoaded, setIsLoaded] = useState(false);

  const stateRef = useRef<JapaPersistedState>(state);
  const persistChainRef = useRef<Promise<void>>(Promise.resolve());

  const enqueuePersist = useCallback((nextState: JapaPersistedState) => {
    const serialized = JSON.stringify(nextState);
    persistChainRef.current = persistChainRef.current
      .then(() => AsyncStorage.setItem(STORAGE_KEY, serialized))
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

  // Initial hydration from AsyncStorage + date rollover check
  useEffect(() => {
    let isMounted = true;

    async function hydrate() {
      try {
        const storedJson = await AsyncStorage.getItem(STORAGE_KEY);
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
          if (rolledOver) {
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

    const nextBeadCount = base.currentBeads + 1;
    if (nextBeadCount >= BEADS_PER_ROUND) {
      const nextRounds = base.completedRoundsToday + 1;
      const updated: JapaPersistedState = {
        ...base,
        currentBeads: 0,
        completedRoundsToday: nextRounds,
      };
      commitState(updated);
      return { roundCompleted: true, completedRoundsToday: nextRounds };
    }

    const updated: JapaPersistedState = {
      ...base,
      currentBeads: nextBeadCount,
    };
    commitState(updated);
    return { roundCompleted: false, completedRoundsToday: base.completedRoundsToday };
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
      commitState({
        ...base,
        dailyGoal: clampGoal(goal),
      });
    },
    [commitState]
  );

  return {
    isLoaded,
    currentBeads: state.currentBeads,
    completedRoundsToday: state.completedRoundsToday,
    dailyGoal: state.dailyGoal,
    lastActiveDate: state.lastActiveDate,
    history: state.history,
    incrementBead,
    undoBead,
    resetCurrentRound,
    setDailyGoal,
  };
}
