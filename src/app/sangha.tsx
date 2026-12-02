import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PublicSadhanaModal } from '@/components/PublicSadhanaModal';
import { ShareSanghaModal } from '@/components/ShareSanghaModal';
import { useAuth } from '@/hooks/useAuth';
import { useJapaStorage } from '@/hooks/useJapaStorage';
import { COLORS, FONTS, RADII, SPACING } from '@/theme/tokens';
import { SanghaPost } from '@/types/sangha';
import {
  deleteSanghaPost,
  fetchSanghaFeed,
  toggleHaribolEncouragement,
} from '@/utils/cloudSync';
import { triggerSelectionHaptic } from '@/utils/haptics';

function formatRelativeTime(isoDate: string): string {
  const diffMs = Math.max(0, Date.now() - new Date(isoDate).getTime());
  const diffMins = Math.floor(diffMs / 60_000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

function formatExpiryLabel(isoDate: string): string {
  const expiresAtMs = new Date(isoDate).getTime() + 24 * 60 * 60 * 1000;
  const remainingMs = Math.max(0, expiresAtMs - Date.now());
  const remainingHours = Math.floor(remainingMs / 3_600_000);
  if (remainingHours >= 1) {
    return `expires in ${remainingHours}h`;
  }
  const remainingMins = Math.max(1, Math.floor(remainingMs / 60_000));
  return `expires in ${remainingMins}m`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function SanghaScreen() {
  const { isConfigured, user } = useAuth();
  const { completedRoundsToday, dailyGoal } = useJapaStorage();

  const [posts, setPosts] = useState<SanghaPost[]>([]);
  const [collectiveRounds, setCollectiveRounds] = useState(0);
  const [isLoading, setIsLoading] = useState(isConfigured);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [shareModalVisible, setShareModalVisible] = useState(false);
  const [inspectTarget, setInspectTarget] = useState<{
    userId: string;
    displayName: string;
  } | null>(null);

  const userId = user?.id ?? null;

  const loadFeed = useCallback(
    async (refresh = false) => {
      if (!isConfigured) {
        setIsLoading(false);
        setIsRefreshing(false);
        return;
      }

      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setFeedError(null);

      try {
        const res = await fetchSanghaFeed(userId);
        setPosts(res.posts);
        setCollectiveRounds(res.collectiveRoundsToday);
      } catch (error) {
        setFeedError(
          error instanceof Error ? error.message : 'Unable to load Sangha feed.'
        );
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
    fetchSanghaFeed(userId)
      .then((res) => {
        if (!active) return;
        setPosts(res.posts);
        setCollectiveRounds(res.collectiveRoundsToday);
        setFeedError(null);
      })
      .catch((error) => {
        if (!active) return;
        setFeedError(
          error instanceof Error ? error.message : 'Unable to load Sangha feed.'
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isConfigured, userId]);

  const handleToggleHaribol = async (post: SanghaPost) => {
    if (!user) {
      triggerSelectionHaptic();
      router.push('/account');
      return;
    }

    triggerSelectionHaptic();
    const optimisticEncouraged = !post.has_encouraged;
    const optimisticCount = Math.max(
      0,
      post.haribol_count + (optimisticEncouraged ? 1 : -1)
    );

    setPosts((prev) =>
      prev.map((p) =>
        p.id === post.id
          ? { ...p, has_encouraged: optimisticEncouraged, haribol_count: optimisticCount }
          : p
      )
    );

    const result = await toggleHaribolEncouragement(post.id);
    if (result) {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id
            ? { ...p, has_encouraged: result.encouraged, haribol_count: result.newCount }
            : p
        )
      );
    } else {
      // Revert optimistic update on failure
      setPosts((prev) => prev.map((p) => (p.id === post.id ? post : p)));
    }
  };

  const performDeletePost = async (post: SanghaPost) => {
    if (!user) return;
    triggerSelectionHaptic();

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const wasPostedToday = new Date(post.created_at).getTime() >= startOfToday.getTime();

    setPosts((prev) => prev.filter((p) => p.id !== post.id));
    if (wasPostedToday) {
      setCollectiveRounds((prev) => Math.max(0, prev - post.rounds_shared));
    }

    const res = await deleteSanghaPost(post.id, user.id);
    if (!res.ok) {
      loadFeed(true);
    }
  };

  const handleDeletePress = (post: SanghaPost) => {
    triggerSelectionHaptic();
    if (Platform.OS === 'web') {
      const confirmed =
        typeof window !== 'undefined'
          ? window.confirm('Delete this shared progress post from Sangha?')
          : true;
      if (confirmed) {
        void performDeletePost(post);
      }
      return;
    }

    Alert.alert(
      'Delete Post?',
      'Remove this shared progress post from the Sangha feed?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void performDeletePost(post);
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/');
              }
            }}
            hitSlop={8}
            style={({ pressed }) => [styles.iconBtn, pressed && styles.iconBtnPressed]}
            accessibilityRole="button"
            accessibilityLabel="Back to Japa Counter"
          >
            <Ionicons name="chevron-back" size={20} color={COLORS.textPrimary} />
          </Pressable>

          <View style={styles.titleBlock}>
            <Text style={styles.eyebrow}>COMMUNITY SADHANA</Text>
            <Text style={styles.screenTitle}>Sangha</Text>
          </View>

          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              router.push('/account');
            }}
            hitSlop={8}
            style={({ pressed }) => [styles.iconBtn, pressed && styles.iconBtnPressed]}
            accessibilityRole="button"
            accessibilityLabel="Account and Cloud Sync"
          >
            <Ionicons
              name={user ? 'person-circle' : 'person-circle-outline'}
              size={22}
              color={user ? COLORS.primary : COLORS.textPrimary}
            />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => loadFeed(true)}
              tintColor={COLORS.primary}
            />
          }
        >
          {/* Collective Rounds Today Banner */}
          <View style={styles.collectiveCard}>
            <View style={styles.collectiveIconBox}>
              <Ionicons name="people" size={18} color={COLORS.primary} />
            </View>
            <View style={styles.collectiveTextCol}>
              <Text style={styles.collectiveCount}>
                {collectiveRounds.toLocaleString()} Rounds chanted together today
              </Text>
              <Text style={styles.collectiveSub}>
                Share your progress and offer Haribol encouragement.
              </Text>
            </View>
          </View>

          {/* 1-Tap Share Card */}
          <View style={styles.shareCard}>
            <View style={styles.shareCopy}>
              <Text style={styles.shareTitle}>Your Sadhana Today</Text>
              <Text style={styles.shareSubtitle}>
                {completedRoundsToday} / {dailyGoal} rounds completed
              </Text>
            </View>
            <Pressable
              onPress={() => {
                triggerSelectionHaptic();
                setShareModalVisible(true);
              }}
              style={({ pressed }) => [
                styles.shareBtn,
                pressed && styles.shareBtnPressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Share Progress with Sangha"
            >
              <Ionicons name="share-social-outline" size={15} color="#FFFFFF" />
              <Text style={styles.shareBtnText}>Share</Text>
            </Pressable>
          </View>

          {!isConfigured ? (
            <View style={styles.emptyCard}>
              <Ionicons name="cloud-offline-outline" size={28} color={COLORS.gold} />
              <Text style={styles.emptyTitle}>Supabase Not Configured Yet</Text>
              <Text style={styles.emptyBody}>
                Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to your .env
                file and run supabase/schema.sql to enable the live Sangha feed.
              </Text>
            </View>
          ) : isLoading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
          ) : feedError ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>Could not load feed</Text>
              <Text style={styles.emptyBody}>{feedError}</Text>
            </View>
          ) : posts.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="flower-outline" size={28} color={COLORS.gold} />
              <Text style={styles.emptyTitle}>Be the first to share today</Text>
              <Text style={styles.emptyBody}>
                Tap Share above to inspire fellow devotees with your daily Japa progress.
              </Text>
            </View>
          ) : (
            <View style={styles.feedList}>
              {posts.map((post) => (
                <View key={post.id} style={styles.postCard}>
                  <View style={styles.postHeader}>
                    <Pressable
                      onPress={() => {
                        triggerSelectionHaptic();
                        setInspectTarget({
                          userId: post.user_id,
                          displayName: post.display_name,
                        });
                      }}
                      style={styles.authorRow}
                      accessibilityRole="button"
                      accessibilityLabel={`View ${post.display_name}'s Sadhana`}
                    >
                      <View style={styles.avatarCircle}>
                        <Text style={styles.avatarInitials}>
                          {getInitials(post.display_name)}
                        </Text>
                      </View>
                      <View style={styles.authorTextCol}>
                        <Text style={styles.authorName}>{post.display_name}</Text>
                        <Text style={styles.postTime}>
                          {formatRelativeTime(post.created_at)} •{' '}
                          {formatExpiryLabel(post.created_at)}
                        </Text>
                      </View>
                    </Pressable>

                    <View style={styles.badgesRow}>
                      <View style={styles.roundsPill}>
                        <Text style={styles.roundsPillText}>
                          {post.rounds_shared} / {post.daily_goal} Rounds
                        </Text>
                      </View>
                      {post.streak_count > 0 ? (
                        <View style={styles.streakPill}>
                          <Ionicons name="flame" size={12} color={COLORS.primary} />
                          <Text style={styles.streakPillText}>{post.streak_count}d</Text>
                        </View>
                      ) : null}
                      {user && post.user_id === user.id ? (
                        <Pressable
                          onPress={() => handleDeletePress(post)}
                          hitSlop={6}
                          style={({ pressed }) => [
                            styles.deleteIconBtn,
                            pressed && styles.deleteIconBtnPressed,
                          ]}
                          accessibilityRole="button"
                          accessibilityLabel="Delete your post"
                        >
                          <Ionicons name="trash-outline" size={14} color={COLORS.danger} />
                        </Pressable>
                      ) : null}
                    </View>
                  </View>

                  {post.reflection_note ? (
                    <Text style={styles.reflectionText}>
                      &ldquo;{post.reflection_note}&rdquo;
                    </Text>
                  ) : null}

                  <View style={styles.postFooter}>
                    <Pressable
                      onPress={() => handleToggleHaribol(post)}
                      style={({ pressed }) => [
                        styles.haribolBtn,
                        post.has_encouraged && styles.haribolBtnActive,
                        pressed && styles.haribolBtnPressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={`Send Haribol encouragement, ${post.haribol_count} total`}
                    >
                      <Text
                        style={[
                          styles.haribolText,
                          post.has_encouraged && styles.haribolTextActive,
                        ]}
                      >
                        🙏 Haribol ({post.haribol_count})
                      </Text>
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </View>

      <ShareSanghaModal
        visible={shareModalVisible}
        onClose={() => setShareModalVisible(false)}
        onShared={() => loadFeed(true)}
      />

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
    backgroundColor: COLORS.background,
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
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnPressed: {
    backgroundColor: COLORS.primarySoft,
  },
  titleBlock: {
    alignItems: 'center',
  },
  eyebrow: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: COLORS.gold,
  },
  screenTitle: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 24,
    lineHeight: 28,
    color: COLORS.textPrimary,
  },
  scrollContent: {
    gap: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  collectiveCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.goldSoft,
    borderRadius: RADII.md,
    padding: SPACING.md,
  },
  collectiveIconBox: {
    width: 38,
    height: 38,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  collectiveTextCol: {
    flex: 1,
    gap: 2,
  },
  collectiveCount: {
    fontFamily: FONTS.sansBold,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  collectiveSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  shareCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    padding: SPACING.md,
  },
  shareCopy: {
    flex: 1,
    gap: 2,
  },
  shareTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  shareSubtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADII.full,
  },
  shareBtnPressed: {
    backgroundColor: COLORS.primaryAccent,
  },
  shareBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  loadingBox: {
    paddingVertical: SPACING.xl,
    alignItems: 'center',
  },
  emptyCard: {
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 20,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  emptyBody: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  feedList: {
    gap: SPACING.sm + 4,
  },
  postCard: {
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    padding: SPACING.md,
    gap: 10,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  authorTextCol: {
    flex: 1,
  },
  deleteIconBtn: {
    width: 26,
    height: 26,
    borderRadius: RADII.full,
    backgroundColor: COLORS.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteIconBtnPressed: {
    opacity: 0.75,
  },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: RADII.full,
    backgroundColor: COLORS.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontFamily: FONTS.sansBold,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  authorName: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  postTime: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  roundsPill: {
    backgroundColor: COLORS.successSoft,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.full,
  },
  roundsPillText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
    color: COLORS.success,
    fontVariant: ['tabular-nums'],
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADII.full,
  },
  streakPillText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  reflectionText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    lineHeight: 19,
    fontStyle: 'italic',
    color: COLORS.textSecondary,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  postFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  haribolBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  haribolBtnActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  haribolBtnPressed: {
    opacity: 0.85,
  },
  haribolText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    color: COLORS.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  haribolTextActive: {
    color: COLORS.primary,
  },
});
