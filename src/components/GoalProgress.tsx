import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';

interface GoalProgressProps {
  completedRounds: number;
  dailyGoal: number;
  onEditGoal: () => void;
}

export function GoalProgress({
  completedRounds,
  dailyGoal,
  onEditGoal,
}: GoalProgressProps) {
  const { theme, colors } = useTheme();
  const safeGoal = Math.max(1, dailyGoal);
  const progressRatio = Math.min(1, completedRounds / safeGoal);
  const isGoalReached = completedRounds >= safeGoal;
  const isTulsiSky = theme.id === 'tulsi-sky';
  const hasCoolShadow = Boolean(colors.cardShadowColor);

  const [animatedProgress] = useState(() => new Animated.Value(progressRatio));

  useEffect(() => {
    Animated.timing(animatedProgress, {
      toValue: progressRatio,
      duration: 320,
      useNativeDriver: false,
    }).start();
  }, [animatedProgress, progressRatio]);

  const progressWidth = animatedProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const milestoneCount = Math.min(safeGoal, 8);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surfaceCard,
          borderColor: colors.cardBorder,
          borderRadius: hasCoolShadow ? 20 : RADII.md,
        },
        hasCoolShadow && {
          shadowColor: colors.cardShadowColor,
          shadowOpacity: 0.18,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 8 },
          elevation: 4,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Daily Goal</Text>
          {isGoalReached ? (
            <View
              style={[
                styles.completedPill,
                {
                  backgroundColor: isTulsiSky
                    ? colors.accentPrimary
                    : colors.successSoft,
                },
              ]}
            >
              <Ionicons
                name="checkmark-circle"
                size={12}
                color={isTulsiSky ? colors.textOnAccent : colors.success}
              />
              <Text
                style={[
                  styles.completedPillText,
                  { color: isTulsiSky ? colors.textOnAccent : colors.success },
                ]}
              >
                Goal Met
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.rightControls}>
          {isTulsiSky ? (
            <View
              style={[
                styles.sakshiRoundsBadge,
                {
                  backgroundColor: colors.accentPrimary,
                  borderColor: colors.accentSecondary,
                },
              ]}
            >
              <Text style={[styles.sakshiRoundsText, { color: colors.textOnAccent }]}>
                {`${completedRounds} / ${safeGoal} Rounds`}
              </Text>
            </View>
          ) : (
            <Text style={[styles.roundsCount, { color: colors.textSecondary }]}>
              <Text style={[styles.roundsStrong, { color: colors.textPrimary }]}>
                {completedRounds}
              </Text>
              {` / ${safeGoal} Rounds`}
            </Text>
          )}

          <Pressable
            onPress={onEditGoal}
            hitSlop={8}
            style={({ pressed }) => [
              styles.editButton,
              {
                backgroundColor: pressed
                  ? colors.primarySoft
                  : colors.surfaceRecessed,
                borderColor: colors.borderHairline,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Adjust daily goal, currently ${safeGoal} rounds`}
          >
            <Ionicons name="options-outline" size={14} color={colors.textSecondary} />
          </Pressable>
        </View>
      </View>

      <View
        style={[
          styles.track,
          { backgroundColor: isTulsiSky ? colors.ringTrack : colors.goldSoft },
        ]}
        accessible
        accessibilityRole="progressbar"
      >
        <Animated.View
          style={[
            styles.fill,
            {
              width: progressWidth,
              backgroundColor: isGoalReached
                ? isTulsiSky
                  ? colors.accentPrimary
                  : colors.success
                : colors.primary,
            },
          ]}
        />
      </View>

      {isTulsiSky ? (
        <View style={styles.sakshiRow}>
          <Text style={[styles.sakshiCaption, { color: colors.textSecondary }]}>
            Sakshi Knots
          </Text>
          <View style={styles.sakshiDots}>
            {Array.from({ length: milestoneCount }, (_, idx) => {
              const isCompleted = idx < completedRounds;
              return (
                <View
                  key={idx}
                  style={[
                    styles.sakshiDot,
                    {
                      backgroundColor: isCompleted
                        ? colors.accentPrimary
                        : colors.ringTrack,
                      borderColor: isCompleted
                        ? colors.accentSecondary
                        : colors.cardBorder,
                    },
                  ]}
                />
              );
            })}
            {safeGoal > milestoneCount ? (
              <Text style={[styles.moreKnotsText, { color: colors.accentSecondary }]}>
                {`+${safeGoal - milestoneCount}`}
              </Text>
            ) : null}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderWidth: 1,
    paddingVertical: SPACING.sm + 4,
    paddingHorizontal: SPACING.md,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
  },
  completedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADII.full,
  },
  completedPillText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
  },
  rightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roundsCount: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  roundsStrong: {
    fontFamily: FONTS.sansBold,
  },
  sakshiRoundsBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.full,
    borderWidth: 1,
  },
  sakshiRoundsText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  editButton: {
    width: 28,
    height: 28,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: {
    width: '100%',
    height: 8,
    borderRadius: RADII.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: RADII.full,
  },
  sakshiRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sakshiCaption: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11,
  },
  sakshiDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  sakshiDot: {
    width: 8,
    height: 8,
    borderRadius: RADII.full,
    borderWidth: 1,
  },
  moreKnotsText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
    fontVariant: ['tabular-nums'],
    marginLeft: 2,
  },
});
