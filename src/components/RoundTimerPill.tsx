import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppSettings } from '@/hooks/useAppSettings';
import { useJapaStorage } from '@/hooks/useJapaStorage';
import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { triggerSelectionHaptic } from '@/utils/haptics';
import { formatDurationSummary, formatTimerMmSs } from '@/utils/timer';

export function RoundTimerPill() {
  const { colors } = useTheme();
  const { showRoundTimer } = useAppSettings();
  const {
    elapsedSeconds,
    isTimerRunning,
    isTimerPaused,
    lastRoundSeconds,
    avgRoundSeconds,
    completedRoundBanner,
    currentBeads,
    toggleTimerPause,
  } = useJapaStorage();

  if (!showRoundTimer) {
    return null;
  }

  const hasCoolShadow = Boolean(colors.cardShadowColor);
  const canTogglePause = isTimerRunning || isTimerPaused || currentBeads > 0;
  const statusLabel = isTimerRunning
    ? 'Chanting'
    : isTimerPaused
      ? 'Paused'
      : 'Ready';

  const secondaryParts: string[] = [];
  if (lastRoundSeconds !== null) {
    secondaryParts.push(`Last: ${formatDurationSummary(lastRoundSeconds)}`);
  }
  if (avgRoundSeconds !== null && avgRoundSeconds !== lastRoundSeconds) {
    secondaryParts.push(`Avg: ${formatDurationSummary(avgRoundSeconds)}`);
  }
  const secondaryLabel = secondaryParts.join(' · ');

  if (completedRoundBanner) {
    const completeText = `Round Complete • ${formatDurationSummary(completedRoundBanner.durationSec)}`;
    const avgText =
      completedRoundBanner.avgSec !== null
        ? `Avg: ${formatDurationSummary(completedRoundBanner.avgSec)}`
        : null;

    return (
      <View
        style={[
          styles.pill,
          {
            backgroundColor: colors.primarySoft,
            borderColor: colors.goldSoft,
          },
          hasCoolShadow && {
            shadowColor: colors.cardShadowColor,
            shadowOpacity: 0.14,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 3 },
            elevation: 2,
          },
        ]}
        accessibilityRole="text"
        accessibilityLabel={avgText ? `${completeText}, ${avgText}` : completeText}
      >
        <View style={styles.mainRow}>
          <Ionicons name="sparkles" size={14} color={colors.primary} />
          <Text style={[styles.completeText, { color: colors.primary }]}>
            {completeText}
          </Text>
          {avgText ? (
            <Text style={[styles.secondaryText, { color: colors.textSecondary }]}>
              {`· ${avgText}`}
            </Text>
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.pill,
        {
          backgroundColor: hasCoolShadow ? colors.surfaceCard : colors.surface,
          borderColor: hasCoolShadow ? colors.cardBorder : colors.borderSubtle,
        },
        hasCoolShadow && {
          shadowColor: colors.cardShadowColor,
          shadowOpacity: 0.12,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 3 },
          elevation: 2,
        },
      ]}
    >
      <View style={styles.mainRow}>
        <View style={styles.leftCluster}>
          <Ionicons
            name="hourglass-outline"
            size={14}
            color={isTimerRunning ? colors.primary : colors.textMuted}
          />
          <Text style={[styles.timerDigits, { color: colors.textPrimary }]}>
            {formatTimerMmSs(elapsedSeconds)}
          </Text>
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: isTimerRunning
                  ? colors.primarySoft
                  : colors.surfaceElevated,
                borderColor: isTimerRunning
                  ? colors.goldSoft
                  : colors.borderHairline,
              },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                {
                  color: isTimerRunning ? colors.primary : colors.textSecondary,
                },
              ]}
            >
              {statusLabel}
            </Text>
          </View>
        </View>

        {secondaryLabel ? (
          <Text
            style={[styles.secondaryText, { color: colors.textMuted }]}
            numberOfLines={1}
          >
            {secondaryLabel}
          </Text>
        ) : null}

        {canTogglePause ? (
          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              toggleTimerPause();
            }}
            hitSlop={6}
            style={({ pressed }) => [
              styles.pauseBtn,
              {
                backgroundColor: pressed
                  ? colors.primarySoft
                  : colors.surfaceElevated,
                borderColor: colors.border,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel={
              isTimerRunning ? 'Pause round timer' : 'Resume round timer'
            }
          >
            <Ionicons
              name={isTimerRunning ? 'pause' : 'play'}
              size={12}
              color={colors.primary}
            />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'center',
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm + 6,
    paddingVertical: 6,
    maxWidth: '100%',
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  leftCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timerDigits: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.3,
  },
  statusBadge: {
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: 7,
    paddingVertical: 1.5,
  },
  statusText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
  },
  secondaryText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
  completeText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  pauseBtn: {
    width: 24,
    height: 24,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

