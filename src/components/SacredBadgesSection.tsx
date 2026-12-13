import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  LayoutChangeEvent,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { BadgeArtworkCard } from '@/components/BadgeArtworkCard';
import {
  BADGE_CATALOG,
  BADGE_TIER_META,
  BadgeDefinition,
  formatBadgeUnlockDate,
  getBadgeProgressStatus,
} from '@/constants/badges';
import { useAuth } from '@/hooks/useAuth';
import { useBadges } from '@/hooks/useBadges';
import { useJapaStorage } from '@/hooks/useJapaStorage';
import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { shareProgressToSangha } from '@/utils/cloudSync';
import { triggerSelectionHaptic } from '@/utils/haptics';

const GRID_GAP = 10;

export function SacredBadgesSection() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { earnedBadges, unlockedCount, totalCount } = useBadges();
  const { completedRoundsToday, dailyGoal, stats } = useJapaStorage();

  const [gridWidth, setGridWidth] = useState(0);
  const [selectedBadge, setSelectedBadge] = useState<BadgeDefinition | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const progressInput = {
    todayRounds: completedRoundsToday,
    totalRounds: stats.totalRounds,
    currentStreak: stats.currentStreak,
  };

  const cardWidth =
    gridWidth > 0 ? Math.floor((gridWidth - GRID_GAP * 2) / 3) : undefined;

  const selectedRecord = selectedBadge ? earnedBadges[selectedBadge.id] : undefined;
  const selectedUnlocked = Boolean(selectedRecord);
  const selectedTierMeta = selectedBadge
    ? BADGE_TIER_META[selectedBadge.tier]
    : null;
  const selectedProgress = selectedBadge
    ? getBadgeProgressStatus(selectedBadge.id, progressInput)
    : null;

  const handleGridLayout = (event: LayoutChangeEvent) => {
    const nextWidth = Math.floor(event.nativeEvent.layout.width);
    if (nextWidth > 0 && nextWidth !== gridWidth) {
      setGridWidth(nextWidth);
    }
  };

  const handleOpenBadge = (badge: BadgeDefinition) => {
    triggerSelectionHaptic();
    setShareFeedback(null);
    setSelectedBadge(badge);
  };

  const handleCloseDetail = () => {
    if (isSharing) return;
    setSelectedBadge(null);
    setShareFeedback(null);
  };

  const handleShareBadge = async () => {
    if (!user || !selectedBadge || !selectedUnlocked || isSharing) return;
    triggerSelectionHaptic();
    setIsSharing(true);
    setShareFeedback(null);

    const res = await shareProgressToSangha({
      userId: user.id,
      roundsShared: completedRoundsToday,
      dailyGoal,
      streakCount: stats.currentStreak,
      reflectionNote: `Unlocked the ${selectedBadge.title} (${selectedBadge.subtitle}) badge! Haribol 🙏`,
    });

    setIsSharing(false);
    if (res.ok) {
      setShareFeedback({ ok: true, text: 'Shared blessing to Sangha!' });
    } else {
      setShareFeedback({
        ok: false,
        text: res.error ?? 'Could not share to Sangha right now.',
      });
    }
  };

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <View style={styles.titleCol}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Sacred Badges
          </Text>
          <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
            Tap any badge card to inspect progress
          </Text>
        </View>

        <View
          style={[
            styles.countPill,
            {
              backgroundColor: colors.primarySoft,
              borderColor: colors.goldSoft,
            },
          ]}
        >
          <Ionicons name="ribbon" size={13} color={colors.primary} />
          <Text style={[styles.countPillText, { color: colors.primary }]}>
            {`${unlockedCount} / ${totalCount} Unlocked`}
          </Text>
        </View>
      </View>

      <View style={styles.grid} onLayout={handleGridLayout}>
        {BADGE_CATALOG.map((badge) => {
          const isUnlocked = Boolean(earnedBadges[badge.id]);

          return (
            <View
              key={badge.id}
              style={
                cardWidth ? { width: cardWidth } : styles.fallbackGridItem
              }
            >
              <BadgeArtworkCard
                badge={badge}
                unlocked={isUnlocked}
                size="grid"
                showTitleBelow
                onPress={() => handleOpenBadge(badge)}
              />
            </View>
          );
        })}
      </View>

      {/* Bottom Sheet Inspection Modal */}
      <Modal
        visible={selectedBadge !== null}
        transparent
        animationType="slide"
        onRequestClose={handleCloseDetail}
      >
        {selectedBadge && selectedTierMeta && selectedProgress ? (
          <Pressable
            style={[styles.sheetBackdrop, { backgroundColor: colors.overlay }]}
            onPress={handleCloseDetail}
          >
            <Pressable
              style={[
                styles.sheetContainer,
                {
                  backgroundColor: colors.surfaceElevated,
                  borderColor: colors.border,
                },
              ]}
              onPress={(e) => e.stopPropagation()}
            >
              <View
                style={[styles.sheetHandle, { backgroundColor: colors.border }]}
              />

              <View style={styles.sheetCardPreview}>
                <BadgeArtworkCard
                  badge={selectedBadge}
                  unlocked={selectedUnlocked}
                  size="large"
                  showTitleBelow={false}
                />
              </View>

              <View
                style={[
                  styles.tierTag,
                  {
                    backgroundColor: selectedUnlocked
                      ? selectedTierMeta.softBg
                      : colors.surface,
                    borderColor: selectedUnlocked
                      ? selectedTierMeta.color
                      : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.tierTagText,
                    {
                      color: selectedUnlocked
                        ? selectedTierMeta.color
                        : colors.textMuted,
                    },
                  ]}
                >
                  {`${selectedTierMeta.label} Tier`}
                </Text>
              </View>

              <Text style={[styles.detailTitle, { color: colors.textPrimary }]}>
                {selectedBadge.title}
              </Text>
              <Text style={[styles.detailSubtitle, { color: colors.gold }]}>
                {selectedBadge.subtitle}
              </Text>
              <Text
                style={[styles.detailDescription, { color: colors.textSecondary }]}
              >
                {selectedBadge.description}
              </Text>

              {selectedUnlocked && selectedRecord ? (
                <View
                  style={[
                    styles.detailStatusBox,
                    {
                      backgroundColor: colors.primarySoft,
                      borderColor: colors.goldSoft,
                    },
                  ]}
                >
                  <Ionicons
                    name="checkmark-circle"
                    size={16}
                    color={colors.primary}
                  />
                  <Text
                    style={[styles.detailStatusText, { color: colors.primary }]}
                  >
                    {`Unlocked on ${formatBadgeUnlockDate(selectedRecord.unlockedAt)}`}
                  </Text>
                </View>
              ) : (
                <View
                  style={[
                    styles.progressBox,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <View style={styles.progressHeader}>
                    <View style={styles.progressTitleRow}>
                      <Ionicons
                        name="lock-closed-outline"
                        size={14}
                        color={colors.textMuted}
                      />
                      <Text
                        style={[
                          styles.progressTitle,
                          { color: colors.textSecondary },
                        ]}
                      >
                        Progress to Unlock
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.progressValue,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {selectedProgress.label}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.progressTrack,
                      { backgroundColor: colors.ringTrack },
                    ]}
                  >
                    <View
                      style={[
                        styles.progressFill,
                        {
                          backgroundColor: colors.primary,
                          width: `${Math.min(
                            100,
                            Math.round(selectedProgress.ratio * 100)
                          )}%`,
                        },
                      ]}
                    />
                  </View>
                </View>
              )}

              {shareFeedback ? (
                <Text
                  style={[
                    styles.shareFeedbackText,
                    {
                      color: shareFeedback.ok ? colors.success : colors.danger,
                    },
                  ]}
                >
                  {shareFeedback.text}
                </Text>
              ) : null}

              <View style={styles.detailActions}>
                {selectedUnlocked && user ? (
                  <Pressable
                    onPress={handleShareBadge}
                    disabled={isSharing}
                    style={({ pressed }) => [
                      styles.detailShareBtn,
                      {
                        backgroundColor: pressed
                          ? colors.primarySoft
                          : colors.surface,
                        borderColor: colors.goldSoft,
                      },
                    ]}
                  >
                    {isSharing ? (
                      <ActivityIndicator size="small" color={colors.primary} />
                    ) : (
                      <>
                        <Ionicons
                          name="people-outline"
                          size={15}
                          color={colors.primary}
                        />
                        <Text
                          style={[
                            styles.detailShareText,
                            { color: colors.primary },
                          ]}
                        >
                          Share to Sangha
                        </Text>
                      </>
                    )}
                  </Pressable>
                ) : null}

                <Pressable
                  onPress={handleCloseDetail}
                  style={({ pressed }) => [
                    styles.detailCloseBtn,
                    {
                      backgroundColor: pressed
                        ? colors.primaryAccent
                        : colors.primary,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.detailCloseText,
                      { color: colors.textOnAccent },
                    ]}
                  >
                    Close
                  </Text>
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        ) : null}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: SPACING.sm + 6,
    marginTop: SPACING.xs,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    flexWrap: 'wrap',
  },
  titleCol: {
    gap: 1,
  },
  sectionTitle: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 22,
    lineHeight: 26,
  },
  sectionSubtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
  },
  countPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  countPillText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
  },
  fallbackGridItem: {
    width: '31%',
  },
  sheetBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    borderTopLeftRadius: RADII.lg,
    borderTopRightRadius: RADII.lg,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingHorizontal: SPACING.lg,
    paddingTop: 12,
    paddingBottom: SPACING.xl,
    alignItems: 'center',
    gap: 8,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: RADII.full,
    marginBottom: 8,
  },
  sheetCardPreview: {
    width: 168,
    marginBottom: 4,
  },
  tierTag: {
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: 9,
    paddingVertical: 3,
    marginTop: 2,
  },
  tierTagText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  detailTitle: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 24,
    lineHeight: 28,
    textAlign: 'center',
    marginTop: 2,
  },
  detailSubtitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    textAlign: 'center',
  },
  detailDescription: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 2,
  },
  detailStatusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginTop: 4,
  },
  detailStatusText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
  },
  progressBox: {
    width: '100%',
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: 12,
    gap: 8,
    marginTop: 4,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  progressTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  progressTitle: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
  },
  progressValue: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    width: '100%',
    height: 7,
    borderRadius: RADII.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADII.full,
  },
  shareFeedbackText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    textAlign: 'center',
  },
  detailActions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 10,
  },
  detailShareBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingVertical: 13,
  },
  detailShareText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
  },
  detailCloseBtn: {
    flex: 1,
    borderRadius: RADII.md,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailCloseText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
  },
});
