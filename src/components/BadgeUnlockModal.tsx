import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { BadgeArtworkCard } from '@/components/BadgeArtworkCard';
import { BADGE_TIER_META, BadgeDefinition } from '@/constants/badges';
import { useAuth } from '@/hooks/useAuth';
import { useBadges } from '@/hooks/useBadges';
import { useJapaStorage } from '@/hooks/useJapaStorage';
import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { shareProgressToSangha } from '@/utils/cloudSync';
import { triggerSelectionHaptic } from '@/utils/haptics';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

function BadgeUnlockModalContent({
  badge,
  onDismiss,
}: {
  badge: BadgeDefinition;
  onDismiss: () => void;
}) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { completedRoundsToday, dailyGoal, stats } = useJapaStorage();

  const [scaleAnim] = useState(() => new Animated.Value(0.84));
  const [opacityAnim] = useState(() => new Animated.Value(0));
  const [isSharing, setIsSharing] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);

  const tierMeta = BADGE_TIER_META[badge.tier];

  useEffect(() => {
    scaleAnim.setValue(0.84);
    opacityAnim.setValue(0);
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 150,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [badge.id, opacityAnim, scaleAnim]);

  const handleDismiss = () => {
    if (isSharing) return;
    triggerSelectionHaptic();
    onDismiss();
  };

  const handleShareBlessing = async () => {
    if (!user || isSharing) return;
    triggerSelectionHaptic();
    setIsSharing(true);
    setShareError(null);

    const message = `Unlocked the ${badge.title} (${badge.subtitle}) badge! Haribol 🙏`;
    const res = await shareProgressToSangha({
      userId: user.id,
      roundsShared: completedRoundsToday,
      dailyGoal,
      streakCount: stats.currentStreak,
      reflectionNote: message,
    });

    setIsSharing(false);

    if (res.ok) {
      onDismiss();
    } else {
      setShareError(res.error ?? 'Could not share to Sangha right now.');
    }
  };

  return (
    <Pressable
      style={[styles.backdrop, { backgroundColor: colors.overlay }]}
      onPress={handleDismiss}
    >
      <Animated.View
        style={[
          styles.dialogWrap,
          {
            opacity: opacityAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <Pressable
          style={[
            styles.dialog,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.goldSoft,
              shadowColor: colors.cardShadowColor ?? colors.textPrimary,
            },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          {/* New Badge Pill */}
          <View
            style={[
              styles.unlockedPill,
              {
                backgroundColor: colors.primarySoft,
                borderColor: colors.goldSoft,
              },
            ]}
          >
            <Ionicons name="sparkles" size={13} color={colors.primary} />
            <Text style={[styles.unlockedPillText, { color: colors.primary }]}>
              New Badge Unlocked!
            </Text>
          </View>

          {/* Collector Portrait Artwork Card */}
          <View style={styles.collectorCardWrap}>
            <BadgeArtworkCard
              badge={badge}
              unlocked
              size="large"
              showTitleBelow={false}
            />
          </View>

          <View
            style={[
              styles.tierPill,
              {
                backgroundColor: tierMeta.softBg,
                borderColor: tierMeta.color,
              },
            ]}
          >
            <Text style={[styles.tierPillText, { color: tierMeta.color }]}>
              {`${tierMeta.label} Tier`}
            </Text>
          </View>

          <Text style={[styles.title, { color: colors.textPrimary }]}>
            {badge.title}
          </Text>
          <Text style={[styles.subtitle, { color: colors.gold }]}>
            {badge.subtitle}
          </Text>

          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {badge.description}
          </Text>

          {shareError ? (
            <Text style={[styles.errorText, { color: colors.danger }]}>
              {shareError}
            </Text>
          ) : null}

          <View style={styles.actionsCol}>
            <Pressable
              onPress={handleDismiss}
              disabled={isSharing}
              style={({ pressed }) => [
                styles.primaryBtn,
                {
                  backgroundColor: pressed ? colors.primaryAccent : colors.primary,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Haribol! Continue"
            >
              <Text style={[styles.primaryBtnText, { color: colors.textOnAccent }]}>
                Haribol! Continue
              </Text>
            </Pressable>

            {user ? (
              <Pressable
                onPress={handleShareBlessing}
                disabled={isSharing}
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  {
                    backgroundColor: pressed
                      ? colors.primarySoft
                      : colors.surface,
                    borderColor: colors.goldSoft,
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Share Blessing to Sangha"
              >
                {isSharing ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <>
                    <Ionicons name="people-outline" size={16} color={colors.primary} />
                    <Text style={[styles.secondaryBtnText, { color: colors.primary }]}>
                      Share Blessing to Sangha
                    </Text>
                  </>
                )}
              </Pressable>
            ) : null}
          </View>
        </Pressable>
      </Animated.View>
    </Pressable>
  );
}

export function BadgeUnlockModal() {
  const { pendingCelebrationBadge, dismissCelebration } = useBadges();

  return (
    <Modal
      visible={pendingCelebrationBadge !== null}
      transparent
      animationType="none"
      onRequestClose={dismissCelebration}
    >
      {pendingCelebrationBadge ? (
        <BadgeUnlockModalContent
          badge={pendingCelebrationBadge}
          onDismiss={dismissCelebration}
        />
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  dialogWrap: {
    width: '100%',
    maxWidth: 370,
  },
  dialog: {
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: 8,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 12,
  },
  unlockedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  unlockedPillText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    letterSpacing: 0.3,
  },
  collectorCardWrap: {
    width: 172,
    marginTop: 6,
    marginBottom: 4,
  },
  tierPill: {
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 2,
  },
  tierPillText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 25,
    lineHeight: 30,
    textAlign: 'center',
    marginTop: 2,
  },
  subtitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    textAlign: 'center',
    marginTop: -4,
  },
  description: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 2,
  },
  errorText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    textAlign: 'center',
  },
  actionsCol: {
    width: '100%',
    gap: 10,
    marginTop: 8,
  },
  primaryBtn: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
  },
  secondaryBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    paddingVertical: 12,
    borderRadius: RADII.md,
  },
  secondaryBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
  },
});
