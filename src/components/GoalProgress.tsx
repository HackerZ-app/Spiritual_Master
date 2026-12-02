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
  const { colors } = useTheme();
  const safeGoal = Math.max(1, dailyGoal);
  const progressRatio = Math.min(1, completedRounds / safeGoal);
  const isGoalReached = completedRounds >= safeGoal;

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

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Daily Goal</Text>
          {isGoalReached ? (
            <View style={[styles.completedPill, { backgroundColor: colors.successSoft }]}>
              <Ionicons name="checkmark-circle" size={12} color={colors.success} />
              <Text style={[styles.completedPillText, { color: colors.success }]}>
                Goal Met
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.rightControls}>
          <Text style={[styles.roundsCount, { color: colors.textSecondary }]}>
            <Text style={[styles.roundsStrong, { color: colors.textPrimary }]}>
              {completedRounds}
            </Text>
            {` / ${safeGoal} Rounds`}
          </Text>
          <Pressable
            onPress={onEditGoal}
            hitSlop={8}
            style={({ pressed }) => [
              styles.editButton,
              {
                backgroundColor: pressed ? colors.primarySoft : colors.surface,
                borderColor: colors.borderSubtle,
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
        style={[styles.track, { backgroundColor: colors.goldSoft }]}
        accessible
        accessibilityRole="progressbar"
      >
        <Animated.View
          style={[
            styles.fill,
            {
              width: progressWidth,
              backgroundColor: isGoalReached ? colors.success : colors.primary,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderRadius: RADII.md,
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
});
