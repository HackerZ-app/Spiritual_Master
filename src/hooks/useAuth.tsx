import { Session, User } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Platform } from 'react-native';

import { useJapaStorage } from '@/hooks/useJapaStorage';
import { UserProfile } from '@/types/sangha';
import {
  clearRemoteDailyLogs,
  fetchUserProfile,
  mergeAndSyncDailyRecords,
  pushDailyRecordAndStats,
  updateSadhanaVisibility,
  updateUserAvatarSeed,
} from '@/utils/cloudSync';
import { getSadhanaDateKey } from '@/utils/sadhanaDay';
import { isSupabaseConfigured, supabase } from '@/utils/supabase';

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  needsEmailConfirmation?: boolean;
}

export interface UseAuthReturn {
  isReady: boolean;
  isConfigured: boolean;
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  isOfflineMode: boolean;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signUp: (email: string, password: string, displayName: string) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  continueOffline: () => void;
  syncNow: () => Promise<void>;
  resetCloudData: () => Promise<{ ok: boolean; error?: string }>;
  syncSadhanaVisibility: (isPublic: boolean) => Promise<void>;
  updateAvatarSeed: (avatarSeed: string) => Promise<{ ok: boolean; error?: string }>;
}

const AuthContext = createContext<UseAuthReturn | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const {
    isLoaded: japaLoaded,
    dailyRecords,
    lastActiveDate,
    todayRecord,
    stats,
    mergeRemoteRecords,
  } = useJapaStorage();

  const [isReady, setIsReady] = useState(!isSupabaseConfigured);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isOfflineMode, setIsOfflineMode] = useState(!isSupabaseConfigured);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const syncedUserRef = useRef<string | null>(null);
  const dailyRecordsRef = useRef(dailyRecords);
  const lastActiveDateRef = useRef(lastActiveDate);
  const profileRef = useRef<UserProfile | null>(profile);

  useEffect(() => {
    dailyRecordsRef.current = dailyRecords;
    lastActiveDateRef.current = lastActiveDate;
  }, [dailyRecords, lastActiveDate]);

  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  const runFullSync = useCallback(
    async (userId: string) => {
      if (!supabase) return;
      setIsSyncing(true);
      try {
        const [prof, merged] = await Promise.all([
          fetchUserProfile(userId),
          mergeAndSyncDailyRecords(
            userId,
            dailyRecordsRef.current,
            getSadhanaDateKey()
          ),
        ]);
        if (merged) {
          mergeRemoteRecords(merged.mergedRecords);
          setLastSyncedAt(new Date().toISOString());
        }
        if (prof) {
          setProfile(
            merged
              ? {
                  ...prof,
                  current_streak: merged.stats.currentStreak,
                  longest_streak: merged.stats.longestStreak,
                  total_rounds: merged.stats.totalRounds,
                  total_points: merged.stats.totalPoints,
                }
              : prof
          );
        }
      } finally {
        setIsSyncing(false);
      }
    },
    [mergeRemoteRecords]
  );

  // Hydrate Supabase session & subscribe to auth state changes
  useEffect(() => {
    if (!supabase) {
      return;
    }

    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!isMounted) return;
        setSession(data.session ?? null);
        if (data.session) {
          setIsOfflineMode(false);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setIsReady(true);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;
      setSession(nextSession ?? null);
      if (nextSession) {
        setIsOfflineMode(false);
      } else {
        setProfile(null);
        syncedUserRef.current = null;
      }
    });

    return () => {
      isMounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Bidirectional merge sync once both auth session and local storage are ready
  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId || !japaLoaded) return;
    if (syncedUserRef.current === userId) return;

    syncedUserRef.current = userId;
    runFullSync(userId).catch(() => {});
  }, [session?.user?.id, japaLoaded, runFullSync]);

  // Background push whenever today's rounds or daily goal change while signed in
  const prevPushedKeyRef = useRef<string>('');
  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId || !japaLoaded || isOfflineMode) return;
    if (todayRecord.roundsCompleted <= 0) return;

    const pushKey = `${userId}:${todayRecord.date}:${todayRecord.roundsCompleted}:${todayRecord.dailyGoal}`;
    if (prevPushedKeyRef.current === pushKey) return;
    prevPushedKeyRef.current = pushKey;

    pushDailyRecordAndStats(userId, todayRecord, stats)
      .then(() => {
        setLastSyncedAt(new Date().toISOString());
      })
      .catch(() => {});
  }, [session?.user?.id, japaLoaded, isOfflineMode, todayRecord, stats]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return { ok: false, error: 'Supabase is not configured in .env yet.' };
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        return { ok: false, error: error.message };
      }
      return { ok: true };
    },
    []
  );

  const signUp = useCallback(
    async (
      email: string,
      password: string,
      displayName: string
    ): Promise<AuthActionResult> => {
      if (!supabase) {
        return { ok: false, error: 'Supabase is not configured in .env yet.' };
      }

      const cleanName = displayName.trim() || 'Sadhaka';
      const emailRedirectTo =
        Platform.OS === 'web' && typeof window !== 'undefined'
          ? `${window.location.origin}/auth/callback`
          : Linking.createURL('/auth/callback');

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo,
          data: {
            display_name: cleanName,
          },
        },
      });

      if (error) {
        return { ok: false, error: error.message };
      }

      if (!data.session) {
        return { ok: true, needsEmailConfirmation: true };
      }

      return { ok: true };
    },
    []
  );

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setProfile(null);
    syncedUserRef.current = null;
  }, []);

  const continueOffline = useCallback(() => {
    setIsOfflineMode(true);
  }, []);

  const syncNow = useCallback(async () => {
    const userId = session?.user?.id;
    if (!userId) return;
    await runFullSync(userId);
  }, [session?.user?.id, runFullSync]);

  const resetCloudData = useCallback(async () => {
    const userId = session?.user?.id;
    if (!userId) return { ok: true };
    const res = await clearRemoteDailyLogs(userId);
    if (res.ok) {
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              current_streak: 0,
              longest_streak: 0,
              total_rounds: 0,
              total_points: 0,
            }
          : prev
      );
      prevPushedKeyRef.current = '';
      setLastSyncedAt(new Date().toISOString());
    }
    return res;
  }, [session?.user?.id]);

  const syncSadhanaVisibility = useCallback(
    async (isPublic: boolean) => {
      const userId = session?.user?.id;
      if (!userId) return;
      const res = await updateSadhanaVisibility(userId, isPublic);
      if (res.ok) {
        setProfile((prev) =>
          prev ? { ...prev, is_sadhana_public: isPublic } : prev
        );
      }
    },
    [session?.user?.id]
  );

  const updateAvatarSeed = useCallback(
    async (avatarSeed: string): Promise<{ ok: boolean; error?: string }> => {
      const userId = session?.user?.id;
      if (!userId) {
        return { ok: false, error: 'Sign in to save your avatar.' };
      }

      const previousSeed = profileRef.current?.avatar_seed ?? '';
      setProfile((prev) => (prev ? { ...prev, avatar_seed: avatarSeed } : prev));

      const res = await updateUserAvatarSeed(userId, avatarSeed);
      if (!res.ok) {
        setProfile((prev) =>
          prev ? { ...prev, avatar_seed: previousSeed } : prev
        );
      }
      return res;
    },
    [session?.user?.id]
  );

  return (
    <AuthContext.Provider
      value={{
        isReady,
        isConfigured: isSupabaseConfigured,
        session,
        user: session?.user ?? null,
        profile,
        isOfflineMode,
        isSyncing,
        lastSyncedAt,
        signIn,
        signUp,
        signOut,
        continueOffline,
        syncNow,
        resetCloudData,
        syncSadhanaVisibility,
        updateAvatarSeed,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): UseAuthReturn {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
