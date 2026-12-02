import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PublicSadhanaModal } from '@/components/PublicSadhanaModal';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { UserProfile } from '@/types/sangha';
import { fetchLeaderboard } from '@/utils/cloudSync';
import { triggerSelectionHaptic } from '@/utils/haptics';

type SortMode = 'points' | 'streak';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function getRankAccent(rank: number): { bg: string; text: string } | null {
  if (rank === 1) return { bg: '#F59E0B', text: '#FFFFFF' };
  if (rank === 2) return { bg: '#94A3B8', text: '#FFFFFF' };
  if (rank === 3) return { bg: '#B45309', text: '#FFFFFF' };
  return null;
}

export default function LeaderboardScreen() {
  const { colors } = useTheme();
  const { isConfigured, user } = useAuth();

  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [sortMode, setSortMode] = useState<SortMode>('points');
  const [isLoading, setIsLoading] = useState(isConfigured);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [inspectTarget, setInspectTarget] = useState<{
    userId: string;
    displayName: string;
  } | null>(null);

  const userId = user?.id ?? null;

  const loadLeaderboard = useCallback(
    async (refresh = false) => {
      if (!isConfigured) {
        setIsLoading(false);
        setIsRefreshing(false);
        return;
      }
      if (refresh) setIsRefreshing(true);
      else setIsLoading(true);
      setErrorMsg(null);

      try {
        const rows = await fetchLeaderboard(userId);
        setProfiles(rows);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to load leaderboard.');
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [isConfigured, userId]
  );

  useEffect(() => {
    if (!isConfigured) return;
    let active = true;
    fetchLeaderboard(userId)
      .then((rows) => {
        if (!active) return;
        setProfiles(rows);
        setErrorMsg(null);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(err instanceof Error ? err.message : 'Unable to load leaderboard.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isConfigured, userId]);

  const sortedProfiles = useMemo(() => {
    const copy = [...profiles];
    copy.sort((a, b) => {
      if (sortMode === 'streak') {
        if (b.current_streak !== a.current_streak) {
          return b.current_streak - a.current_streak;
        }
        return b.total_points - a.total_points;
      }
      if (b.total_points !== a.total_points) {
        return b.total_points - a.total_points;
      }
      return b.current_streak - a.current_streak;
    });
    return copy;
  }, [profiles, sortMode]);

  const handleBack = () => {
    triggerSelectionHaptic();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <View style={styles.container}>
        <View style={styles.topBar}>
          <Pressable
            onPress={handleBack}
            hitSlop={8}
            style={({ pressed }) => [
              styles.backBtn,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
              pressed && { backgroundColor: colors.primarySoft },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Ionicons name="chevron-back" size={20} color={colors.textPrimary} />
          </Pressable>

          <View style={styles.titleBlock}>
            <Text style={[styles.eyebrow, { color: colors.gold }]}>SANGHA RANKING</Text>
            <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>
              Leaderboard
            </Text>
          </View>

          <View style={styles.topBarSpacer} />
        </View>

        <View
          style={[
            styles.toggleRow,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              setSortMode('points');
            }}
            style={[
              styles.togglePill,
              sortMode === 'points' && {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.toggleText,
                {
                  color:
                    sortMode === 'points' ? colors.primary : colors.textSecondary,
                },
              ]}
            >
              By Sadhana Points
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              setSortMode('streak');
            }}
            style={[
              styles.togglePill,
              sortMode === 'streak' && {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.toggleText,
                {
                  color:
                    sortMode === 'streak' ? colors.primary : colors.textSecondary,
                },
              ]}
            >
              By Streak
            </Text>
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => loadLeaderboard(true)}
              tintColor={colors.primary}
            />
          }
        >
          {!isConfigured ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
              ]}
            >
              <Ionicons name="cloud-offline-outline" size={26} color={colors.gold} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                Supabase Not Configured
              </Text>
              <Text style={[styles.emptyBody, { color: colors.textSecondary }]}>
                Configure your .env credentials to view the community leaderboard.
              </Text>
            </View>
          ) : isLoading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : errorMsg ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                Could not load leaderboard
              </Text>
              <Text style={[styles.emptyBody, { color: colors.textSecondary }]}>
                {errorMsg}
              </Text>
            </View>
          ) : sortedProfiles.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
              ]}
            >
              <Ionicons name="trophy-outline" size={26} color={colors.gold} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                No Public Sadhakas Yet
              </Text>
              <Text style={[styles.emptyBody, { color: colors.textSecondary }]}>
                Set your Sadhana Log to Public in Logs to appear here.
              </Text>
            </View>
          ) : (
            <View style={styles.list}>
              {sortedProfiles.map((devotee, idx) => {
                const rank = idx + 1;
                const accent = getRankAccent(rank);
                const isSelf = userId !== null && devotee.id === userId;

                return (
                  <Pressable
                    key={devotee.id}
                    onPress={() => {
                      triggerSelectionHaptic();
                      setInspectTarget({
                        userId: devotee.id,
                        displayName: devotee.display_name,
                      });
                    }}
                    style={({ pressed }) => [
                      styles.rowCard,
                      {
                        backgroundColor: colors.surfaceElevated,
                        borderColor: isSelf ? colors.primary : colors.border,
                      },
                      pressed && { backgroundColor: colors.surface },
                    ]}
                  >
                    <View
                      style={[
                        styles.rankBadge,
                        {
                          backgroundColor: accent ? accent.bg : colors.surface,
                          borderColor: accent ? accent.bg : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.rankText,
                          { color: accent ? accent.text : colors.textSecondary },
                        ]}
                      >
                        {rank}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.avatarCircle,
                        { backgroundColor: colors.primarySoft },
                      ]}
                    >
                      <Text style={[styles.avatarText, { color: colors.primary }]}>
                        {getInitials(devotee.display_name)}
                      </Text>
                    </View>

                    <View style={styles.infoCol}>
                      <View style={styles.nameRow}>
                        <Text
                          style={[styles.nameText, { color: colors.textPrimary }]}
                          numberOfLines={1}
                        >
                          {devotee.display_name}
                        </Text>
                        {isSelf ? (
                          <View
                            style={[
                              styles.youBadge,
                              { backgroundColor: colors.primarySoft },
                            ]}
                          >
                            <Text style={[styles.youText, { color: colors.primary }]}>
                              You
                            </Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={[styles.subMetrics, { color: colors.textSecondary }]}>
                        {devotee.total_rounds.toLocaleString()} rounds · 🔥{' '}
                        {devotee.current_streak}d streak
                      </Text>
                    </View>

                    <View style={styles.pointsCol}>
                      <Text style={[styles.pointsVal, { color: colors.primary }]}>
                        {devotee.total_points.toLocaleString()}
                      </Text>
                      <Text style={[styles.pointsLbl, { color: colors.textMuted }]}>
                        pts
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}

          <Text style={[styles.footerNote, { color: colors.textMuted }]}>
            Only devotees who set their Sadhana Log to Public appear on the community
            leaderboard.
          </Text>
        </ScrollView>
      </View>

      <PublicSadhanaModal
        visible={inspectTarget !== null}
        targetUserId={inspectTarget?.userId ?? null}
        targetDisplayName={inspectTarget?.displayName ?? 'Sadhaka'}
        onClose={() => setInspectTarget(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: SPACING.md + 4,
    paddingTop: SPACING.sm,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    alignItems: 'center',
  },
  eyebrow: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.4,
  },
  screenTitle: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 24,
    lineHeight: 28,
  },
  topBarSpacer: {
    width: 40,
  },
  toggleRow: {
    flexDirection: 'row',
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: 4,
    gap: 4,
    marginBottom: SPACING.md,
  },
  togglePill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  toggleText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
  },
  scrollContent: {
    gap: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  loadingBox: {
    paddingVertical: SPACING.xl,
    alignItems: 'center',
  },
  emptyCard: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 20,
    textAlign: 'center',
  },
  emptyBody: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  list: {
    gap: SPACING.sm + 2,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 4,
  },
  rankBadge: {
    width: 26,
    height: 26,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    fontFamily: FONTS.sansBold,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: FONTS.sansBold,
    fontSize: 13,
  },
  infoCol: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  nameText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
  },
  youBadge: {
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderRadius: RADII.full,
  },
  youText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
  },
  subMetrics: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  pointsCol: {
    alignItems: 'flex-end',
  },
  pointsVal: {
    fontFamily: FONTS.sansBold,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  pointsLbl: {
    fontFamily: FONTS.sansRegular,
    fontSize: 10,
  },
  footerNote: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    paddingHorizontal: SPACING.sm,
  },
});
