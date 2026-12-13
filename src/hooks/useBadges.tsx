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
  BADGE_BY_ID,
  BADGE_CATALOG,
  BadgeDefinition,
  BadgeId,
  EarnedBadgesMap,
  isBrahmaMuhurtaTime,
  isSteadyPaceDuration,
} from '@/constants/badges';
import { useJapaStorage } from '@/hooks/useJapaStorage';

const EARNED_BADGES_STORAGE_KEY = '@japa/earned_badges_v1';

const VALID_BADGE_IDS = new Set<BadgeId>(BADGE_CATALOG.map((b) => b.id));

function sanitizeEarnedBadges(raw: unknown): EarnedBadgesMap {
  if (!raw || typeof raw !== 'object') {
    return {};
  }

  const sanitized: EarnedBadgesMap = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!VALID_BADGE_IDS.has(key as BadgeId)) continue;
    if (!value || typeof value !== 'object') continue;
    const unlockedAt = (value as { unlockedAt?: unknown }).unlockedAt;
    if (typeof unlockedAt === 'string' && unlockedAt.length > 0) {
      sanitized[key as BadgeId] = { unlockedAt };
    }
  }
  return sanitized;
}

export interface UseBadgesReturn {
  isLoaded: boolean;
  earnedBadges: EarnedBadgesMap;
  unlockedCount: number;
  totalCount: number;
  pendingCelebrationBadge: BadgeDefinition | null;
  dismissCelebration: () => void;
  isBadgeUnlocked: (id: BadgeId) => boolean;
}

const BadgesContext = createContext<UseBadgesReturn | null>(null);

export function BadgesProvider({ children }: { children: React.ReactNode }) {
  const {
    isLoaded: japaLoaded,
    completedRoundsToday,
    dailyRecords,
    stats,
    roundDurationsHistory,
    lastRoundCompletion,
  } = useJapaStorage();

  const [isLoaded, setIsLoaded] = useState(false);
  const [earnedBadges, setEarnedBadges] = useState<EarnedBadgesMap>({});
  const [celebrationQueue, setCelebrationQueue] = useState<BadgeDefinition[]>([]);

  const earnedRef = useRef<EarnedBadgesMap>({});
  const isMountedRef = useRef(true);
  const hasRunInitialRetroactiveRef = useRef(false);
  const lastHandledCompletionSeqRef = useRef(0);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Hydrate persisted badges on mount
  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(EARNED_BADGES_STORAGE_KEY)
      .then((raw) => {
        if (!active) return;
        if (raw) {
          const sanitized = sanitizeEarnedBadges(JSON.parse(raw));
          earnedRef.current = sanitized;
          setEarnedBadges(sanitized);
        }
      })
      .catch((error) => {
        console.warn('Failed to load earned badges:', error);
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

  // Evaluate badges retroactively on load and celebrate new unlocks on round completion
  useEffect(() => {
    if (!isLoaded || !japaLoaded) return;

    const todayRounds = completedRoundsToday;
    const totalRounds = stats.totalRounds;
    const currentStreak = stats.currentStreak;
    const maxHistoricalDailyRounds = Math.max(
      todayRounds,
      ...Object.values(dailyRecords).map((r) => r.roundsCompleted)
    );

    const isInitialPass = !hasRunInitialRetroactiveRef.current;
    hasRunInitialRetroactiveRef.current = true;

    const hasNewRoundCompletion =
      lastRoundCompletion !== null &&
      lastRoundCompletion.seq > lastHandledCompletionSeqRef.current;

    if (hasNewRoundCompletion && lastRoundCompletion) {
      lastHandledCompletionSeqRef.current = lastRoundCompletion.seq;
    }

    const qualifiedIds: BadgeId[] = [];

    if (totalRounds >= 1) qualifiedIds.push('first_round');
    if (
      todayRounds >= 8 ||
      (isInitialPass && maxHistoricalDailyRounds >= 8)
    ) {
      qualifiedIds.push('eight_rounds');
    }
    if (
      todayRounds >= 16 ||
      (isInitialPass && maxHistoricalDailyRounds >= 16)
    ) {
      qualifiedIds.push('sixteen_rounds');
    }
    if (currentStreak >= 7 || stats.longestStreak >= 7) {
      qualifiedIds.push('streak_7');
    }
    if (currentStreak >= 21 || stats.longestStreak >= 21) {
      qualifiedIds.push('streak_21');
    }
    if (currentStreak >= 30 || stats.longestStreak >= 30) {
      qualifiedIds.push('streak_30');
    }
    if (totalRounds >= 108) {
      qualifiedIds.push('lifetime_108');
    }

    if (
      hasNewRoundCompletion &&
      lastRoundCompletion &&
      isBrahmaMuhurtaTime(new Date(lastRoundCompletion.completedAtIso))
    ) {
      qualifiedIds.push('brahma_muhurta');
    }

    if (
      (hasNewRoundCompletion &&
        lastRoundCompletion &&
        isSteadyPaceDuration(lastRoundCompletion.durationSec)) ||
      (isInitialPass && roundDurationsHistory.some((sec) => isSteadyPaceDuration(sec)))
    ) {
      qualifiedIds.push('steady_pace');
    }

    const currentEarned = earnedRef.current;
    const newlyUnlocked: BadgeDefinition[] = [];
    const nowIso = new Date().toISOString();
    let updatedMap: EarnedBadgesMap | null = null;

    for (const id of qualifiedIds) {
      if (!currentEarned[id]) {
        if (!updatedMap) {
          updatedMap = { ...currentEarned };
        }
        updatedMap[id] = { unlockedAt: nowIso };
        newlyUnlocked.push(BADGE_BY_ID[id]);
      }
    }

    if (updatedMap) {
      const nextMap = updatedMap;
      earnedRef.current = nextMap;
      AsyncStorage.setItem(EARNED_BADGES_STORAGE_KEY, JSON.stringify(nextMap))
        .catch((error) => {
          console.warn('Failed to persist earned badges:', error);
        })
        .finally(() => {
          if (!isMountedRef.current) return;
          setEarnedBadges(earnedRef.current);
          if (!isInitialPass && hasNewRoundCompletion && newlyUnlocked.length > 0) {
            setCelebrationQueue((prev) => {
              const existingIds = new Set(prev.map((b) => b.id));
              const additions = newlyUnlocked.filter((b) => !existingIds.has(b.id));
              return additions.length > 0 ? [...prev, ...additions] : prev;
            });
          }
        });
    }
  }, [
    completedRoundsToday,
    dailyRecords,
    isLoaded,
    japaLoaded,
    lastRoundCompletion,
    roundDurationsHistory,
    stats.currentStreak,
    stats.longestStreak,
    stats.totalRounds,
  ]);

  const dismissCelebration = useCallback(() => {
    setCelebrationQueue((prev) => prev.slice(1));
  }, []);

  const isBadgeUnlocked = useCallback(
    (id: BadgeId) => Boolean(earnedBadges[id]),
    [earnedBadges]
  );

  const unlockedCount = useMemo(
    () => Object.keys(earnedBadges).length,
    [earnedBadges]
  );

  const pendingCelebrationBadge = celebrationQueue[0] ?? null;

  return (
    <BadgesContext.Provider
      value={{
        isLoaded,
        earnedBadges,
        unlockedCount,
        totalCount: BADGE_CATALOG.length,
        pendingCelebrationBadge,
        dismissCelebration,
        isBadgeUnlocked,
      }}
    >
      {children}
    </BadgesContext.Provider>
  );
}

export function useBadges(): UseBadgesReturn {
  const ctx = useContext(BadgesContext);
  if (!ctx) {
    throw new Error('useBadges must be used within a BadgesProvider');
  }
  return ctx;
}
