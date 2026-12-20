import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  ShlokaEntry,
  formatShlokaForClipboard,
  formatShlokaForSangha,
} from '@/constants/dailyShlokas';
import { useAuth } from '@/hooks/useAuth';
import { useDailyShloka } from '@/hooks/useDailyShloka';
import { useJapaStorage } from '@/hooks/useJapaStorage';
import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { shareProgressToSangha } from '@/utils/cloudSync';
import { triggerSelectionHaptic } from '@/utils/haptics';

export function useShlokaActions(shloka: ShlokaEntry) {
  const { user, isConfigured } = useAuth();
  const { completedRoundsToday, dailyGoal, stats } = useJapaStorage();

  const [isSharing, setIsSharing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyVerse = async () => {
    triggerSelectionHaptic();
    try {
      await Clipboard.setStringAsync(formatShlokaForClipboard(shloka));
      setCopied(true);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2200);
    } catch {
      setShareFeedback({
        ok: false,
        text: 'Could not copy verse right now.',
      });
    }
  };

  const handleShareToSangha = async (onSuccess?: () => void) => {
    if (isSharing) return;
    triggerSelectionHaptic();
    setShareFeedback(null);

    if (!user) {
      setShareFeedback({
        ok: false,
        text: isConfigured
          ? 'Sign in from Profile to share this verse with Sangha.'
          : 'Offline mode — connect Supabase & sign in to share with Sangha.',
      });
      return;
    }

    setIsSharing(true);
    const res = await shareProgressToSangha({
      userId: user.id,
      roundsShared: completedRoundsToday,
      dailyGoal,
      streakCount: stats.currentStreak,
      reflectionNote: formatShlokaForSangha(shloka),
    });
    setIsSharing(false);

    if (res.ok) {
      setShareFeedback({
        ok: true,
        text: 'Verse shared with Sangha! Haribol 🙏',
      });
      onSuccess?.();
    } else {
      setShareFeedback({
        ok: false,
        text: res.error ?? 'Could not share with Sangha right now.',
      });
    }
  };

  return {
    isSharing,
    copied,
    shareFeedback,
    handleCopyVerse,
    handleShareToSangha,
    clearFeedback: () => setShareFeedback(null),
  };
}

export function ShlokaVerseBody({ shloka }: { shloka: ShlokaEntry }) {
  const { colors } = useTheme();

  return (
    <View style={styles.verseBody}>
      <View
        style={[
          styles.refPill,
          {
            backgroundColor: colors.primarySoft,
            borderColor: colors.goldSoft,
          },
        ]}
      >
        <Ionicons name="book-outline" size={12} color={colors.primary} />
        <Text style={[styles.refPillText, { color: colors.primary }]}>
          {`${shloka.source} • ${shloka.reference}`}
        </Text>
      </View>

      <Text style={[styles.sanskritText, { color: colors.textPrimary }]}>
        {shloka.sanskrit}
      </Text>

      <Text style={[styles.transliterationText, { color: colors.textSecondary }]}>
        {shloka.transliteration}
      </Text>

      <Text style={[styles.translationText, { color: colors.textPrimary }]}>
        {`“${shloka.translation}”`}
      </Text>

      <View
        style={[
          styles.reflectionBox,
          {
            backgroundColor: colors.surface,
            borderColor: colors.borderSubtle,
          },
        ]}
      >
        <Ionicons name="sparkles-outline" size={13} color={colors.gold} />
        <Text style={[styles.reflectionText, { color: colors.textSecondary }]}>
          {shloka.reflection}
        </Text>
      </View>
    </View>
  );
}

export function DailyShlokaCard() {
  const { colors } = useTheme();
  const { completedRoundsToday, dailyGoal } = useJapaStorage();
  const { todayShloka, isUnlocked, remainingRounds } = useDailyShloka();
  const {
    isSharing,
    copied,
    shareFeedback,
    handleCopyVerse,
    handleShareToSangha,
  } = useShlokaActions(todayShloka);

  const hasCoolShadow = Boolean(colors.cardShadowColor);
  const safeGoal = Math.max(1, dailyGoal);
  const progressRatio = Math.min(1, completedRoundsToday / safeGoal);

  if (!isUnlocked) {
    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: hasCoolShadow ? colors.surfaceCard : colors.surface,
            borderColor: hasCoolShadow ? colors.cardBorder : colors.borderSubtle,
          },
          hasCoolShadow && {
            shadowColor: colors.cardShadowColor,
            shadowOpacity: 0.12,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 4 },
            elevation: 2,
          },
        ]}
      >
        <View style={styles.lockedHeader}>
          <View style={styles.lockedLeft}>
            <View
              style={[
                styles.lockedIconBox,
                {
                  backgroundColor: colors.surfaceElevated,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons name="lock-closed-outline" size={15} color={colors.textMuted} />
            </View>
            <View style={styles.lockedTextCol}>
              <Text style={[styles.lockedTitle, { color: colors.textPrimary }]}>
                Daily Shloka Sealed
              </Text>
              <Text style={[styles.lockedSubtitle, { color: colors.textSecondary }]}>
                {`Complete ${remainingRounds} more ${
                  remainingRounds === 1 ? 'round' : 'rounds'
                } to unlock today's verse`}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.teaserPill,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.borderHairline,
              },
            ]}
          >
            <Text style={[styles.teaserPillText, { color: colors.gold }]}>
              {todayShloka.source}
            </Text>
          </View>
        </View>

        <View style={[styles.progressTrack, { backgroundColor: colors.ringTrack }]}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: colors.primary,
                width: `${Math.round(progressRatio * 100)}%`,
              },
            ]}
          />
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surfaceCard,
          borderColor: colors.goldSoft,
        },
        hasCoolShadow && {
          shadowColor: colors.cardShadowColor,
          shadowOpacity: 0.16,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 },
          elevation: 4,
        },
      ]}
    >
      <ShlokaVerseBody shloka={todayShloka} />

      {shareFeedback ? (
        <Text
          style={[
            styles.feedbackText,
            { color: shareFeedback.ok ? colors.success : colors.textSecondary },
          ]}
        >
          {shareFeedback.text}
        </Text>
      ) : null}

      <View style={styles.actionsRow}>
        <Pressable
          onPress={() => void handleShareToSangha()}
          disabled={isSharing}
          style={({ pressed }) => [
            styles.actionBtn,
            {
              backgroundColor: pressed ? colors.goldSoft : colors.primarySoft,
              borderColor: colors.goldSoft,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Share verse to Sangha"
        >
          {isSharing ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <>
              <Ionicons name="people-outline" size={14} color={colors.primary} />
              <Text style={[styles.actionBtnText, { color: colors.primary }]}>
                Share to Sangha
              </Text>
            </>
          )}
        </Pressable>

        <Pressable
          onPress={() => void handleCopyVerse()}
          style={({ pressed }) => [
            styles.actionBtn,
            {
              backgroundColor: pressed ? colors.primarySoft : colors.surface,
              borderColor: copied ? colors.success : colors.border,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Copy verse to clipboard"
        >
          <Ionicons
            name={copied ? 'checkmark-circle-outline' : 'copy-outline'}
            size={14}
            color={copied ? colors.success : colors.textSecondary}
          />
          <Text
            style={[
              styles.actionBtnText,
              { color: copied ? colors.success : colors.textPrimary },
            ]}
          >
            {copied ? 'Copied ✓' : 'Copy Verse'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.sm + 4,
    gap: 10,
  },
  lockedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  lockedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  lockedIconBox: {
    width: 30,
    height: 30,
    borderRadius: RADII.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  lockedTextCol: {
    flex: 1,
    minWidth: 0,
  },
  lockedTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
  },
  lockedSubtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11.5,
    marginTop: 1,
  },
  teaserPill: {
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
    flexShrink: 0,
  },
  teaserPillText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
  },
  progressTrack: {
    width: '100%',
    height: 5,
    borderRadius: RADII.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: RADII.full,
  },
  verseBody: {
    gap: 7,
    alignItems: 'center',
  },
  refPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  refPillText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
  },
  sanskritText: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 2,
  },
  transliterationText: {
    fontFamily: FONTS.serifMedium,
    fontStyle: 'italic',
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
  translationText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12.5,
    lineHeight: 18,
    textAlign: 'center',
  },
  reflectionBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: RADII.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginTop: 2,
  },
  reflectionText: {
    flex: 1,
    fontFamily: FONTS.sansMedium,
    fontSize: 11.5,
    lineHeight: 16,
  },
  feedbackText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11.5,
    textAlign: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: RADII.sm,
    paddingVertical: 9,
    paddingHorizontal: 10,
  },
  actionBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
  },
});
