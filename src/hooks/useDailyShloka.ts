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

import {
  SHLOKA_BY_ID,
  ShlokaEntry,
  getDailyShloka,
} from '@/constants/dailyShlokas';
import { useJapaStorage } from '@/hooks/useJapaStorage';
import { getSadhanaDateKey } from '@/utils/sadhanaDay';

const UNLOCKED_SHLOKAS_STORAGE_KEY = '@japa/unlocked_shlokas_v1';
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface UnlockedShlokaHistoryItem {
  dateKey: string;
  shloka: ShlokaEntry;
}

export interface UseDailyShlokaReturn {
  isLoaded: boolean;
  sadhanaDateKey: string;
  todayShloka: ShlokaEntry;
  isUnlocked: boolean;
  remainingRounds: number;
  justUnlockedModalVisible: boolean;
  dismissUnlockModal: () => void;
  unlockedMap: Record<string, string>;
  unlockedHistory: UnlockedShlokaHistoryItem[];
}

function sanitizeUnlockedMap(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object') {
    return {};
  }

  const sanitized: Record<string, string> = {};
  for (const [dateKey, shlokaId] of Object.entries(
    raw as Record<string, unknown>
  )) {
    if (!ISO_DATE_RE.test(dateKey)) continue;
    if (typeof shlokaId !== 'string' || !SHLOKA_BY_ID[shlokaId]) continue;
    sanitized[dateKey] = shlokaId;
  }
  return sanitized;
}

const DailyShlokaContext = createContext<UseDailyShlokaReturn | null>(null);

function useDailyShlokaInternal(): UseDailyShlokaReturn {
  const {
    isLoaded: japaLoaded,
    completedRoundsToday,
    dailyGoal,
    lastActiveDate,
    dailyRecords,
  } = useJapaStorage();

  const sadhanaDateKey = lastActiveDate || getSadhanaDateKey();
  const todayRounds = completedRoundsToday;
  const safeGoal = Math.max(1, dailyGoal);

  const [isLoaded, setIsLoaded] = useState(false);
  const [unlockedMap, setUnlockedMap] = useState<Record<string, string>>({});
  const [justUnlockedModalVisible, setJustUnlockedModalVisible] =
    useState(false);

  const unlockedMapRef = useRef<Record<string, string>>({});
  const isMountedRef = useRef(true);
  const hasRunInitialPassRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(UNLOCKED_SHLOKAS_STORAGE_KEY)
      .then((raw) => {
        if (!active) return;
        if (raw) {
          const sanitized = sanitizeUnlockedMap(JSON.parse(raw));
          unlockedMapRef.current = sanitized;
          setUnlockedMap(sanitized);
        }
      })
      .catch((error) => {
        console.warn('Failed to load unlocked shlokas:', error);
      })
      .finally(() => {
        if (active) {
          setIsLoaded(true);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const todayShloka = useMemo(
    () => getDailyShloka(sadhanaDateKey),
    [sadhanaDateKey]
  );

  useEffect(() => {
    if (!isLoaded || !japaLoaded) return;

    const isInitialPass = !hasRunInitialPassRef.current;
    hasRunInitialPassRef.current = true;

    const currentMap = unlockedMapRef.current;
    let nextMap: Record<string, string> | null = null;
    let unlockedTodayNow = false;

    if (isInitialPass) {
      for (const record of Object.values(dailyRecords)) {
        if (record.goalMet && !currentMap[record.date]) {
          if (!nextMap) nextMap = { ...currentMap };
          nextMap[record.date] = getDailyShloka(record.date).id;
        }
      }
    }

    if (todayRounds >= safeGoal && !(nextMap ?? currentMap)[sadhanaDateKey]) {
      if (!nextMap) nextMap = { ...currentMap };
      nextMap[sadhanaDateKey] = todayShloka.id;
      unlockedTodayNow = !isInitialPass;
    }

    if (nextMap) {
      const persistedMap = nextMap;
      unlockedMapRef.current = persistedMap;
      AsyncStorage.setItem(
        UNLOCKED_SHLOKAS_STORAGE_KEY,
        JSON.stringify(persistedMap)
      )
        .catch((error) => {
          console.warn('Failed to persist unlocked shlokas:', error);
        })
        .finally(() => {
          if (!isMountedRef.current) return;
          setUnlockedMap(unlockedMapRef.current);
          if (unlockedTodayNow) {
            setJustUnlockedModalVisible(true);
          }
        });
    }
  }, [
    dailyRecords,
    isLoaded,
    japaLoaded,
    sadhanaDateKey,
    safeGoal,
    todayRounds,
    todayShloka.id,
  ]);

  const dismissUnlockModal = useCallback(() => {
    setJustUnlockedModalVisible(false);
  }, []);

  const isUnlocked = Boolean(unlockedMap[sadhanaDateKey]) || todayRounds >= safeGoal;
  const remainingRounds = Math.max(0, safeGoal - todayRounds);

  const unlockedHistory = useMemo<UnlockedShlokaHistoryItem[]>(() => {
    return Object.entries(unlockedMap)
      .map(([dateKey, shlokaId]) => {
        const shloka = SHLOKA_BY_ID[shlokaId] ?? getDailyShloka(dateKey);
        return { dateKey, shloka };
      })
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  }, [unlockedMap]);

  return {
    isLoaded,
    sadhanaDateKey,
    todayShloka,
    isUnlocked,
    remainingRounds,
    justUnlockedModalVisible,
    dismissUnlockModal,
    unlockedMap,
    unlockedHistory,
  };
}

export function DailyShlokaProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const value = useDailyShlokaInternal();
  return React.createElement(DailyShlokaContext.Provider, { value }, children);
}

export function useDailyShloka(): UseDailyShlokaReturn {
  const ctx = useContext(DailyShlokaContext);
  if (!ctx) {
    throw new Error('useDailyShloka must be used within a DailyShlokaProvider');
  }
  return ctx;
}
