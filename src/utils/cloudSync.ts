import { DailyRecord, SadhanaStats } from '@/types/japa';
import {
  AdminUserRecord,
  PublicDevoteeSadhana,
  SanghaFeedResult,
  SanghaPost,
  UserProfile,
} from '@/types/sangha';
import { addDaysToDateKey, getLocalDateKey } from '@/utils/date';
import { buildDailyRecord, calculateSadhanaStats } from '@/utils/sadhana';
import { supabase } from '@/utils/supabase';

interface RemoteDailyLogRow {
  log_date: string;
  rounds_completed: number;
  daily_goal: number;
  points_earned: number;
  goal_met: boolean;
}

interface RemoteSanghaPostRow {
  id: string;
  user_id: string;
  rounds_shared: number;
  daily_goal: number;
  streak_count: number;
  reflection_note: string | null;
  haribol_count: number;
  created_at: string;
  profiles:
    | { display_name: string; avatar_seed?: string | null }
    | { display_name: string; avatar_seed?: string | null }[]
    | null;
}

export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.warn('Failed to fetch profile:', error.message);
    return null;
  }
  return data as UserProfile | null;
}

export async function mergeAndSyncDailyRecords(
  userId: string,
  localRecords: Record<string, DailyRecord>,
  todayKey: string
): Promise<{ mergedRecords: Record<string, DailyRecord>; stats: SadhanaStats } | null> {
  if (!supabase) return null;

  const { data: remoteRows, error: fetchError } = await supabase
    .from('daily_logs')
    .select('log_date, rounds_completed, daily_goal, points_earned, goal_met')
    .eq('user_id', userId);

  if (fetchError) {
    console.warn('Failed to fetch remote daily_logs:', fetchError.message);
    return null;
  }

  const remoteMap = new Map<string, RemoteDailyLogRow>();
  for (const row of (remoteRows ?? []) as RemoteDailyLogRow[]) {
    remoteMap.set(row.log_date, row);
  }

  const mergedRecords: Record<string, DailyRecord> = {};
  const allDates = new Set<string>([
    ...Object.keys(localRecords),
    ...Array.from(remoteMap.keys()),
  ]);

  const rowsToUpsert: {
    user_id: string;
    log_date: string;
    rounds_completed: number;
    daily_goal: number;
    points_earned: number;
    goal_met: boolean;
    updated_at: string;
  }[] = [];

  const nowIso = new Date().toISOString();

  for (const dateKey of allDates) {
    const local = localRecords[dateKey];
    const remote = remoteMap.get(dateKey);

    const localRounds = local?.roundsCompleted ?? 0;
    const remoteRounds = remote?.rounds_completed ?? 0;
    const bestRounds = Math.max(localRounds, remoteRounds);

    const bestGoal =
      localRounds >= remoteRounds
        ? (local?.dailyGoal ?? remote?.daily_goal ?? 4)
        : (remote?.daily_goal ?? local?.dailyGoal ?? 4);

    if (bestRounds <= 0 && !local && !remote) continue;

    const normalized = buildDailyRecord(dateKey, bestRounds, bestGoal);
    mergedRecords[dateKey] = normalized;

    if (!remote || localRounds > remoteRounds) {
      rowsToUpsert.push({
        user_id: userId,
        log_date: dateKey,
        rounds_completed: normalized.roundsCompleted,
        daily_goal: normalized.dailyGoal,
        points_earned: normalized.pointsEarned,
        goal_met: normalized.goalMet,
        updated_at: nowIso,
      });
    }
  }

  if (rowsToUpsert.length > 0) {
    const { error: upsertError } = await supabase
      .from('daily_logs')
      .upsert(rowsToUpsert, { onConflict: 'user_id,log_date' });

    if (upsertError) {
      console.warn('Failed to upsert merged daily_logs:', upsertError.message);
    }
  }

  const stats = calculateSadhanaStats(mergedRecords, todayKey);

  const { error: profileError } = await supabase
    .from('profiles')
    .update({
      current_streak: stats.currentStreak,
      longest_streak: stats.longestStreak,
      total_rounds: stats.totalRounds,
      total_points: stats.totalPoints,
      updated_at: nowIso,
    })
    .eq('id', userId);

  if (profileError) {
    console.warn('Failed to update profile stats:', profileError.message);
  }

  return { mergedRecords, stats };
}

export async function pushDailyRecordAndStats(
  userId: string,
  record: DailyRecord,
  stats: SadhanaStats
): Promise<void> {
  if (!supabase) return;
  const nowIso = new Date().toISOString();

  try {
    await supabase.from('daily_logs').upsert(
      {
        user_id: userId,
        log_date: record.date,
        rounds_completed: record.roundsCompleted,
        daily_goal: record.dailyGoal,
        points_earned: record.pointsEarned,
        goal_met: record.goalMet,
        updated_at: nowIso,
      },
      { onConflict: 'user_id,log_date' }
    );

    await supabase
      .from('profiles')
      .update({
        current_streak: stats.currentStreak,
        longest_streak: stats.longestStreak,
        total_rounds: stats.totalRounds,
        total_points: stats.totalPoints,
        updated_at: nowIso,
      })
      .eq('id', userId);
  } catch (error) {
    console.warn('Background cloud sync failed:', error);
  }
}

export async function clearRemoteDailyLogs(userId: string): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: true };

  const { error: deleteError } = await supabase
    .from('daily_logs')
    .delete()
    .eq('user_id', userId);

  if (deleteError) {
    return { ok: false, error: deleteError.message };
  }

  const { error: profileError } = await supabase
    .from('profiles')
    .update({
      current_streak: 0,
      longest_streak: 0,
      total_rounds: 0,
      total_points: 0,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);

  if (profileError) {
    return { ok: false, error: profileError.message };
  }

  return { ok: true };
}

export async function fetchSanghaFeed(
  currentUserId: string | null
): Promise<SanghaFeedResult> {
  if (!supabase) {
    return { posts: [], collectiveRoundsToday: 0 };
  }

  // Silently clean up >24h expired posts in Postgres to save storage
  void supabase
    .rpc('cleanup_expired_sangha_posts')
    .then(({ error: cleanupErr }) => {
      if (cleanupErr) {
        console.warn('Background Sangha cleanup skipped:', cleanupErr.message);
      }
    });

  const cutoffIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const { data: postRows, error } = await supabase
    .from('sangha_posts')
    .select(
      'id, user_id, rounds_shared, daily_goal, streak_count, reflection_note, haribol_count, created_at, profiles!sangha_posts_user_id_fkey(display_name, avatar_seed)'
    )
    .gte('created_at', cutoffIso)
    .order('created_at', { ascending: false })
    .limit(40);

  if (error) {
    throw new Error(error.message);
  }

  const rows = (postRows ?? []) as unknown as RemoteSanghaPostRow[];
  const postIds = rows.map((r) => r.id);

  const encouragedSet = new Set<string>();
  if (currentUserId && postIds.length > 0) {
    const { data: encRows } = await supabase
      .from('sangha_encouragements')
      .select('post_id')
      .eq('user_id', currentUserId)
      .in('post_id', postIds);

    for (const row of (encRows ?? []) as { post_id: string }[]) {
      encouragedSet.add(row.post_id);
    }
  }

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const startOfTodayMs = startOfToday.getTime();

  let collectiveRoundsToday = 0;

  const posts: SanghaPost[] = rows.map((row) => {
    const profileObj = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
    const displayName = profileObj?.display_name?.trim() || 'Sadhaka';
    const avatarSeed = profileObj?.avatar_seed ?? '';

    if (new Date(row.created_at).getTime() >= startOfTodayMs) {
      collectiveRoundsToday += row.rounds_shared;
    }

    return {
      id: row.id,
      user_id: row.user_id,
      rounds_shared: row.rounds_shared,
      daily_goal: row.daily_goal,
      streak_count: row.streak_count,
      reflection_note: row.reflection_note,
      haribol_count: row.haribol_count,
      created_at: row.created_at,
      display_name: displayName,
      avatar_seed: avatarSeed,
      has_encouraged: encouragedSet.has(row.id),
    };
  });

  return { posts, collectiveRoundsToday };
}

export async function shareProgressToSangha(params: {
  userId: string;
  roundsShared: number;
  dailyGoal: number;
  streakCount: number;
  reflectionNote?: string;
}): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }

  const trimmedNote = params.reflectionNote?.trim() ?? '';
  const safeNote = trimmedNote.length > 0 ? trimmedNote.slice(0, 140) : null;

  const { error } = await supabase.from('sangha_posts').insert({
    user_id: params.userId,
    rounds_shared: Math.max(0, params.roundsShared),
    daily_goal: Math.max(1, params.dailyGoal),
    streak_count: Math.max(0, params.streakCount),
    reflection_note: safeNote,
  });

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function toggleHaribolEncouragement(
  postId: string
): Promise<{ encouraged: boolean; newCount: number } | null> {
  if (!supabase) return null;

  const { data, error } = await supabase.rpc('toggle_haribol', {
    target_post_id: postId,
  });

  if (error) {
    console.warn('Failed to toggle Haribol:', error.message);
    return null;
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return null;

  return {
    encouraged: Boolean(row.encouraged),
    newCount: Number(row.new_count ?? 0),
  };
}

export async function deleteSanghaPost(
  postId: string,
  userId: string
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }

  const { error } = await supabase
    .from('sangha_posts')
    .delete()
    .eq('id', postId)
    .eq('user_id', userId);

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function updateSadhanaVisibility(
  userId: string,
  isPublic: boolean
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    return { ok: true };
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      is_sadhana_public: isPublic,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function updateUserAvatarSeed(
  userId: string,
  avatarSeed: string
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    return { ok: false, error: 'Supabase is not configured.' };
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      avatar_seed: avatarSeed,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

export async function fetchPublicDevoteeSadhana(
  targetUserId: string,
  viewerUserId: string | null
): Promise<PublicDevoteeSadhana | null> {
  if (!supabase) return null;

  const { data: profileData, error: profileErr } = await supabase
    .from('profiles')
    .select(
      'id, display_name, avatar_seed, current_streak, longest_streak, total_rounds, total_points, is_sadhana_public, updated_at'
    )
    .eq('id', targetUserId)
    .maybeSingle();

  if (profileErr || !profileData) {
    return null;
  }

  const profile = profileData as UserProfile;
  const isOwner = viewerUserId !== null && viewerUserId === targetUserId;

  if (!profile.is_sadhana_public && !isOwner) {
    return {
      profile,
      isPrivate: true,
      dailyRecords: {},
    };
  }

  const todayKey = getLocalDateKey();
  const twelveWeeksAgoKey = addDaysToDateKey(todayKey, -83);

  const { data: logRows, error: logsErr } = await supabase
    .from('daily_logs')
    .select('log_date, rounds_completed, daily_goal')
    .eq('user_id', targetUserId)
    .gte('log_date', twelveWeeksAgoKey);

  if (logsErr) {
    return {
      profile,
      isPrivate: false,
      dailyRecords: {},
    };
  }

  const dailyRecords: Record<string, DailyRecord> = {};
  for (const row of (logRows ?? []) as {
    log_date: string;
    rounds_completed: number;
    daily_goal: number;
  }[]) {
    dailyRecords[row.log_date] = buildDailyRecord(
      row.log_date,
      row.rounds_completed,
      row.daily_goal
    );
  }

  return {
    profile,
    isPrivate: false,
    dailyRecords,
  };
}

export async function fetchLeaderboard(
  currentUserId: string | null
): Promise<UserProfile[]> {
  if (!supabase) return [];

  const { data: publicProfiles, error } = await supabase
    .from('profiles')
    .select(
      'id, display_name, avatar_seed, current_streak, longest_streak, total_rounds, total_points, is_sadhana_public, updated_at'
    )
    .eq('is_sadhana_public', true)
    .order('total_points', { ascending: false })
    .limit(25);

  if (error) {
    throw new Error(error.message);
  }

  const list = (publicProfiles ?? []) as UserProfile[];

  if (currentUserId && !list.some((p) => p.id === currentUserId)) {
    const own = await fetchUserProfile(currentUserId);
    if (own) {
      list.push(own);
    }
  }

  return list;
}

export async function fetchAdminUsers(): Promise<AdminUserRecord[]> {
  if (!supabase) {
    throw new Error('Supabase is not configured in .env yet.');
  }

  const { data, error } = await supabase.rpc('get_admin_users');

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as Partial<AdminUserRecord>[];
  return rows.map((row) => ({
    user_id: String(row.user_id ?? ''),
    email: String(row.email ?? ''),
    display_name: String(row.display_name ?? 'Sadhaka'),
    avatar_seed: String(row.avatar_seed ?? ''),
    current_streak: Number(row.current_streak ?? 0),
    longest_streak: Number(row.longest_streak ?? 0),
    total_rounds: Number(row.total_rounds ?? 0),
    total_points: Number(row.total_points ?? 0),
    is_sadhana_public: Boolean(row.is_sadhana_public),
    created_at: String(row.created_at ?? ''),
    last_sign_in_at: row.last_sign_in_at ? String(row.last_sign_in_at) : null,
    updated_at: String(row.updated_at ?? row.created_at ?? ''),
  }));
}
