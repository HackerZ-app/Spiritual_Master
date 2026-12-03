import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DevoteeAvatar } from '@/components/DevoteeAvatar';
import { PublicSadhanaModal } from '@/components/PublicSadhanaModal';
import { ThemedScreenBackground } from '@/components/ThemedScreenBackground';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { AdminUserRecord } from '@/types/sangha';
import { isAdminUser } from '@/utils/admin';
import { fetchAdminUsers } from '@/utils/cloudSync';
import { triggerSelectionHaptic } from '@/utils/haptics';

type AdminSortMode = 'newest' | 'rounds' | 'streak';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function formatShortDate(isoDate?: string | null): string {
  if (!isoDate) return 'Never';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatLastActive(isoDate?: string | null): string {
  if (!isoDate) return 'Never';
  const parsed = new Date(isoDate);
  const timeMs = parsed.getTime();
  if (Number.isNaN(timeMs)) return '—';

  const diffMs = Math.max(0, Date.now() - timeMs);
  const diffMins = Math.floor(diffMs / 60_000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatShortDate(isoDate);
}

export default function AdminScreen() {
  const { colors } = useTheme();
  const { isReady, isConfigured, user } = useAuth();
  const hasAdminAccess = isReady && isAdminUser(user?.email);

  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<AdminSortMode>('newest');
  const [isLoading, setIsLoading] = useState(isConfigured);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    isConfigured ? null : 'Supabase is not configured in .env.'
  );
  const [snapshotNowMs, setSnapshotNowMs] = useState(() => Date.now());
  const [copiedUserId, setCopiedUserId] = useState<string | null>(null);
  const [inspectTarget, setInspectTarget] = useState<{
    userId: string;
    displayName: string;
    avatarSeed: string;
  } | null>(null);

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Strict route guard: redirect non-admin users away immediately (including direct web URL navigation)
  useEffect(() => {
    if (isReady && !isAdminUser(user?.email)) {
      router.replace('/');
    }
  }, [isReady, user?.email]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const loadAdminDirectory = useCallback(
    async (refresh = false) => {
      if (!hasAdminAccess) return;
      if (!isConfigured) {
        setIsLoading(false);
        setIsRefreshing(false);
        setErrorMsg('Supabase is not configured in .env.');
        return;
      }

      if (refresh) setIsRefreshing(true);
      else setIsLoading(true);
      setErrorMsg(null);

      try {
        const list = await fetchAdminUsers();
        setSnapshotNowMs(Date.now());
        setUsers(list);
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to fetch devotee directory.'
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [hasAdminAccess, isConfigured]
  );

  useEffect(() => {
    if (!hasAdminAccess || !isConfigured) return;
    let active = true;

    fetchAdminUsers()
      .then((list) => {
        if (!active) return;
        setSnapshotNowMs(Date.now());
        setUsers(list);
        setErrorMsg(null);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to fetch devotee directory.'
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [hasAdminAccess, isConfigured]);

  const summary = useMemo(() => {
    let collectiveRounds = 0;
    let activeLast7Days = 0;

    for (const devotee of users) {
      collectiveRounds += devotee.total_rounds;
      if (devotee.last_sign_in_at) {
        const lastActiveMs = new Date(devotee.last_sign_in_at).getTime();
        if (!Number.isNaN(lastActiveMs) && snapshotNowMs - lastActiveMs <= SEVEN_DAYS_MS) {
          activeLast7Days += 1;
        }
      }
    }

    return {
      totalUsers: users.length,
      collectiveRounds,
      activeLast7Days,
    };
  }, [snapshotNowMs, users]);

  const filteredAndSortedUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = query
      ? users.filter(
          (item) =>
            item.display_name.toLowerCase().includes(query) ||
            item.email.toLowerCase().includes(query)
        )
      : [...users];

    filtered.sort((a, b) => {
      if (sortMode === 'rounds') {
        if (b.total_rounds !== a.total_rounds) {
          return b.total_rounds - a.total_rounds;
        }
        return b.total_points - a.total_points;
      }

      if (sortMode === 'streak') {
        if (b.current_streak !== a.current_streak) {
          return b.current_streak - a.current_streak;
        }
        return b.longest_streak - a.longest_streak;
      }

      const bJoined = new Date(b.created_at).getTime() || 0;
      const aJoined = new Date(a.created_at).getTime() || 0;
      return bJoined - aJoined;
    });

    return filtered;
  }, [users, searchQuery, sortMode]);

  const handleCopyEmail = async (userId: string, email: string) => {
    if (!email) return;
    triggerSelectionHaptic();
    try {
      await Clipboard.setStringAsync(email);
      setCopiedUserId(userId);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        setCopiedUserId(null);
        copyTimerRef.current = null;
      }, 1800);
    } catch {
      // Ignore clipboard write errors
    }
  };

  const handleBack = () => {
    triggerSelectionHaptic();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  if (!hasAdminAccess) {
    return (
      <ThemedScreenBackground>
        <SafeAreaView style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </SafeAreaView>
      </ThemedScreenBackground>
    );
  }

  return (
    <ThemedScreenBackground>
      <SafeAreaView
        style={styles.safeArea}
        edges={['top', 'bottom', 'left', 'right']}
      >
      <View style={styles.container}>
        {/* Top Bar */}
        <View style={styles.topBar}>
          <Pressable
            onPress={handleBack}
            hitSlop={8}
            style={({ pressed }) => [
              styles.iconButton,
              { backgroundColor: colors.surface, borderColor: colors.border },
              pressed && { backgroundColor: colors.primarySoft },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Ionicons name="chevron-back" size={20} color={colors.textPrimary} />
          </Pressable>

          <View style={styles.titleBlock}>
            <Text style={[styles.eyebrow, { color: colors.gold }]}>ADMIN CONSOLE</Text>
            <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>
              Devotee Directory
            </Text>
          </View>

          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              void loadAdminDirectory(true);
            }}
            hitSlop={8}
            disabled={isLoading || isRefreshing}
            style={({ pressed }) => [
              styles.iconButton,
              { backgroundColor: colors.surface, borderColor: colors.border },
              pressed && { backgroundColor: colors.primarySoft },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Refresh devotee directory"
          >
            <Ionicons name="refresh-outline" size={18} color={colors.textPrimary} />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => loadAdminDirectory(true)}
              tintColor={colors.primary}
            />
          }
        >
          {/* Top Summary Strip */}
          <View style={styles.summaryRow}>
            <View
              style={[
                styles.summaryCard,
                { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
              ]}
            >
              <Ionicons name="people-outline" size={16} color={colors.primary} />
              <Text style={[styles.summaryVal, { color: colors.textPrimary }]}>
                {summary.totalUsers.toLocaleString()}
              </Text>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                Total Users
              </Text>
            </View>

            <View
              style={[
                styles.summaryCard,
                { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
              ]}
            >
              <Ionicons name="flower-outline" size={16} color={colors.gold} />
              <Text style={[styles.summaryVal, { color: colors.textPrimary }]}>
                {summary.collectiveRounds.toLocaleString()}
              </Text>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                Total Rounds
              </Text>
            </View>

            <View
              style={[
                styles.summaryCard,
                { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
              ]}
            >
              <Ionicons name="pulse-outline" size={16} color={colors.success} />
              <Text style={[styles.summaryVal, { color: colors.textPrimary }]}>
                {summary.activeLast7Days.toLocaleString()}
              </Text>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
                Active (7d)
              </Text>
            </View>
          </View>

          {/* Search & Sort Controls */}
          <View style={styles.controlsBlock}>
            <View
              style={[
                styles.searchBar,
                { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
              ]}
            >
              <Ionicons name="search-outline" size={17} color={colors.textMuted} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search by devotee name or email..."
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                autoCorrect={false}
                style={[styles.searchInput, { color: colors.textPrimary }]}
                accessibilityLabel="Search devotees by name or email"
              />
              {searchQuery.length > 0 ? (
                <Pressable
                  onPress={() => setSearchQuery('')}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Clear search"
                >
                  <Ionicons name="close-circle" size={17} color={colors.textMuted} />
                </Pressable>
              ) : null}
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.sortRow}
            >
              {(
                [
                  { id: 'newest', label: 'Newest Joined' },
                  { id: 'rounds', label: 'Most Rounds' },
                  { id: 'streak', label: 'Highest Streak' },
                ] as { id: AdminSortMode; label: string }[]
              ).map((option) => {
                const isSelected = sortMode === option.id;
                return (
                  <Pressable
                    key={option.id}
                    onPress={() => {
                      triggerSelectionHaptic();
                      setSortMode(option.id);
                    }}
                    style={[
                      styles.sortChip,
                      {
                        backgroundColor: isSelected ? colors.primarySoft : colors.surface,
                        borderColor: isSelected ? colors.primary : colors.border,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                  >
                    <Text
                      style={[
                        styles.sortChipText,
                        { color: isSelected ? colors.primary : colors.textSecondary },
                      ]}
                    >
                      {option.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Directory List */}
          {isLoading ? (
            <View style={styles.stateBox}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[styles.stateBody, { color: colors.textSecondary }]}>
                Loading registered devotees...
              </Text>
            </View>
          ) : errorMsg ? (
            <View
              style={[
                styles.errorCard,
                { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
              ]}
            >
              <Ionicons name="alert-circle-outline" size={22} color={colors.danger} />
              <Text style={[styles.errorTitle, { color: colors.danger }]}>
                Could Not Load Admin Directory
              </Text>
              <Text style={[styles.errorBody, { color: colors.textPrimary }]}>
                {errorMsg}
              </Text>
              <Pressable
                onPress={() => void loadAdminDirectory(false)}
                style={[styles.retryBtn, { backgroundColor: colors.danger }]}
              >
                <Text style={styles.retryText}>Retry</Text>
              </Pressable>
            </View>
          ) : filteredAndSortedUsers.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
              ]}
            >
              <Ionicons name="search-outline" size={24} color={colors.gold} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                No Matching Devotees
              </Text>
              <Text style={[styles.stateBody, { color: colors.textSecondary }]}>
                {searchQuery.trim()
                  ? `No users match "${searchQuery.trim()}".`
                  : 'No registered users found yet.'}
              </Text>
            </View>
          ) : (
            <View style={styles.cardsList}>
              {filteredAndSortedUsers.map((devotee) => {
                const isCopied = copiedUserId === devotee.user_id;
                return (
                  <View
                    key={devotee.user_id}
                    style={[
                      styles.userCard,
                      { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
                    ]}
                  >
                    {/* Header: Avatar + Name + Public/Private */}
                    <View style={styles.cardHeader}>
                      <DevoteeAvatar
                        avatarSeed={devotee.avatar_seed}
                        displayName={devotee.display_name}
                        size={42}
                      />

                      <View style={styles.identityCol}>
                        <View style={styles.nameBadgeRow}>
                          <Text
                            style={[styles.devoteeName, { color: colors.textPrimary }]}
                            numberOfLines={1}
                          >
                            {devotee.display_name}
                          </Text>

                          <View
                            style={[
                              styles.visibilityBadge,
                              {
                                backgroundColor: devotee.is_sadhana_public
                                  ? colors.successSoft
                                  : colors.surface,
                                borderColor: devotee.is_sadhana_public
                                  ? colors.success
                                  : colors.border,
                              },
                            ]}
                          >
                            <Ionicons
                              name={
                                devotee.is_sadhana_public
                                  ? 'globe-outline'
                                  : 'lock-closed-outline'
                              }
                              size={11}
                              color={
                                devotee.is_sadhana_public
                                  ? colors.success
                                  : colors.textMuted
                              }
                            />
                            <Text
                              style={[
                                styles.visibilityText,
                                {
                                  color: devotee.is_sadhana_public
                                    ? colors.success
                                    : colors.textSecondary,
                                },
                              ]}
                            >
                              {devotee.is_sadhana_public ? 'Public' : 'Private'}
                            </Text>
                          </View>
                        </View>

                        <View style={styles.emailRow}>
                          <Text
                            style={[styles.emailText, { color: colors.textSecondary }]}
                            numberOfLines={1}
                          >
                            {devotee.email || 'No email'}
                          </Text>
                          {devotee.email ? (
                            <Pressable
                              onPress={() =>
                                void handleCopyEmail(devotee.user_id, devotee.email)
                              }
                              hitSlop={6}
                              style={({ pressed }) => [
                                styles.copyBtn,
                                {
                                  backgroundColor: isCopied
                                    ? colors.successSoft
                                    : colors.surface,
                                  borderColor: isCopied ? colors.success : colors.border,
                                },
                                pressed && { opacity: 0.8 },
                              ]}
                              accessibilityRole="button"
                              accessibilityLabel={`Copy email ${devotee.email}`}
                            >
                              <Ionicons
                                name={isCopied ? 'checkmark' : 'copy-outline'}
                                size={12}
                                color={isCopied ? colors.success : colors.textSecondary}
                              />
                              <Text
                                style={[
                                  styles.copyBtnText,
                                  {
                                    color: isCopied
                                      ? colors.success
                                      : colors.textSecondary,
                                  },
                                ]}
                              >
                                {isCopied ? 'Copied' : 'Copy'}
                              </Text>
                            </Pressable>
                          ) : null}
                        </View>
                      </View>
                    </View>

                    {/* Key Metrics Row */}
                    <View
                      style={[
                        styles.metricsRow,
                        { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
                      ]}
                    >
                      <View style={styles.metricCell}>
                        <Text style={[styles.metricVal, { color: colors.textPrimary }]}>
                          {devotee.total_rounds.toLocaleString()}
                        </Text>
                        <Text style={[styles.metricLbl, { color: colors.textMuted }]}>
                          Rounds
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.metricDivider,
                          { backgroundColor: colors.borderSubtle },
                        ]}
                      />
                      <View style={styles.metricCell}>
                        <Text style={[styles.metricVal, { color: colors.primary }]}>
                          {devotee.total_points.toLocaleString()}
                        </Text>
                        <Text style={[styles.metricLbl, { color: colors.textMuted }]}>
                          Points
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.metricDivider,
                          { backgroundColor: colors.borderSubtle },
                        ]}
                      />
                      <View style={styles.metricCell}>
                        <Text style={[styles.metricVal, { color: colors.textPrimary }]}>
                          {devotee.current_streak}d
                        </Text>
                        <Text style={[styles.metricLbl, { color: colors.textMuted }]}>
                          Streak
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.metricDivider,
                          { backgroundColor: colors.borderSubtle },
                        ]}
                      />
                      <View style={styles.metricCell}>
                        <Text style={[styles.metricVal, { color: colors.textPrimary }]}>
                          {devotee.longest_streak}d
                        </Text>
                        <Text style={[styles.metricLbl, { color: colors.textMuted }]}>
                          Longest
                        </Text>
                      </View>
                    </View>

                    {/* Metadata Footer */}
                    <View style={styles.cardFooter}>
                      <View style={styles.metaTextCol}>
                        <Text style={[styles.metaText, { color: colors.textMuted }]}>
                          {`Joined ${formatShortDate(devotee.created_at)} · Active ${formatLastActive(
                            devotee.last_sign_in_at
                          )}`}
                        </Text>
                      </View>

                      {devotee.total_rounds > 0 ? (
                        <Pressable
                          onPress={() => {
                            triggerSelectionHaptic();
                            setInspectTarget({
                              userId: devotee.user_id,
                              displayName: devotee.display_name,
                              avatarSeed: devotee.avatar_seed,
                            });
                          }}
                          style={({ pressed }) => [
                            styles.viewSadhanaBtn,
                            {
                              backgroundColor: colors.primarySoft,
                              borderColor: colors.goldSoft,
                            },
                            pressed && { backgroundColor: colors.goldSoft },
                          ]}
                          accessibilityRole="button"
                          accessibilityLabel={`View ${devotee.display_name}'s Sadhana`}
                        >
                          <Ionicons
                            name="calendar-outline"
                            size={13}
                            color={colors.primary}
                          />
                          <Text style={[styles.viewSadhanaText, { color: colors.primary }]}>
                            View Sadhana
                          </Text>
                        </Pressable>
                      ) : null}
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>
      </View>

      <PublicSadhanaModal
        visible={inspectTarget !== null}
        targetUserId={inspectTarget?.userId ?? null}
        targetDisplayName={inspectTarget?.displayName ?? 'Sadhaka'}
        targetAvatarSeed={inspectTarget?.avatarSeed}
        onClose={() => setInspectTarget(null)}
      />
      </SafeAreaView>
    </ThemedScreenBackground>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  iconButton: {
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
  scrollContent: {
    gap: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  summaryCard: {
    flex: 1,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingVertical: SPACING.sm + 4,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
    gap: 3,
  },
  summaryVal: {
    fontFamily: FONTS.sansBold,
    fontSize: 18,
    fontVariant: ['tabular-nums'],
  },
  summaryLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11,
    textAlign: 'center',
  },
  controlsBlock: {
    gap: SPACING.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 10 : 6,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
    paddingVertical: 4,
  },
  sortRow: {
    flexDirection: 'row',
    gap: 8,
  },
  sortChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: RADII.full,
    borderWidth: 1,
  },
  sortChipText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
  },
  stateBox: {
    paddingVertical: SPACING.xl,
    alignItems: 'center',
    gap: 10,
  },
  stateBody: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    textAlign: 'center',
  },
  errorCard: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: 8,
  },
  errorTitle: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 19,
    textAlign: 'center',
  },
  errorBody: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: 4,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: RADII.full,
  },
  retryText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    color: '#FFFFFF',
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
    fontSize: 19,
    textAlign: 'center',
  },
  cardsList: {
    gap: SPACING.sm + 4,
  },
  userCard: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.md,
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  identityCol: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  nameBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  devoteeName: {
    flex: 1,
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
  },
  visibilityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADII.full,
  },
  visibilityText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emailText: {
    flex: 1,
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  copyBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADII.sm,
    borderWidth: 1,
    paddingVertical: 9,
  },
  metricCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  metricVal: {
    fontFamily: FONTS.sansBold,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  metricLbl: {
    fontFamily: FONTS.sansMedium,
    fontSize: 10,
  },
  metricDivider: {
    width: 1,
    height: 22,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  metaTextCol: {
    flex: 1,
    minWidth: 140,
  },
  metaText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
  },
  viewSadhanaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  viewSadhanaText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
  },
});
