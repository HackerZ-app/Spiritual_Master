import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS, RADII, SPACING } from '@/theme/tokens';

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
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Text style={styles.label}>Daily Goal</Text>
          {isGoalReached ? (
            <View style={styles.completedPill}>
              <Ionicons name="checkmark-circle" size={12} color={COLORS.success} />
              <Text style={styles.completedPillText}>Goal Met</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.rightControls}>
          <Text style={styles.roundsCount}>
            <Text style={styles.roundsStrong}>{completedRounds}</Text>
            {` / ${safeGoal} Rounds`}
          </Text>
          <Pressable
            onPress={onEditGoal}
            hitSlop={8}
            style={({ pressed }) => [styles.editButton, pressed && styles.editButtonPressed]}
            accessibilityRole="button"
            accessibilityLabel={`Adjust daily goal, currently ${safeGoal} rounds`}
          >
            <Ionicons name="options-outline" size={14} color={COLORS.textSecondary} />
          </Pressable>
        </View>
      </View>

      <View style={styles.track} accessible accessibilityRole="progressbar">
        <Animated.View
          style={[
            styles.fill,
            {
              width: progressWidth,
              backgroundColor: isGoalReached ? COLORS.success : COLORS.primary,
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
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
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
    color: COLORS.textSecondary,
  },
  completedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.successSoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADII.full,
  },
  completedPillText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
    color: COLORS.success,
  },
  rightControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roundsCount: {
    fontFamily: FONTS.sansMedium,
    fontSize: 14,
    color: COLORS.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  roundsStrong: {
    fontFamily: FONTS.sansBold,
    color: COLORS.textPrimary,
  },
  editButton: {
    width: 28,
    height: 28,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButtonPressed: {
    backgroundColor: COLORS.primarySoft,
  },
  track: {
    width: '100%',
    height: 8,
    borderRadius: RADII.full,
    backgroundColor: COLORS.goldSoft,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: RADII.full,
  },
});
