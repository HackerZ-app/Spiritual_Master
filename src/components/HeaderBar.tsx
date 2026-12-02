import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS, RADII, SPACING } from '@/theme/tokens';

interface HeaderBarProps {
  dateText: string;
  greeting?: string;
  streakDays?: number;
  totalPoints?: number;
  remindersEnabled?: boolean;
  isSignedIn?: boolean;
  onPressSadhana?: () => void;
  onPressReminders?: () => void;
  onPressSangha?: () => void;
}

export function HeaderBar({
  dateText,
  greeting = 'Hare Krishna',
  streakDays = 0,
  totalPoints = 0,
  remindersEnabled = false,
  isSignedIn = false,
  onPressSadhana,
  onPressReminders,
  onPressSangha,
}: HeaderBarProps) {
  const streakLabel = streakDays === 1 ? '1 Day' : `${streakDays} Days`;

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.dateColumn}>
          <Text style={styles.eyebrow} numberOfLines={1}>
            {greeting}
          </Text>
          <Text style={styles.dateText}>{dateText}</Text>
        </View>

        <View style={styles.rightActions}>
          <Pressable
            onPress={onPressSangha}
            disabled={!onPressSangha}
            hitSlop={6}
            style={({ pressed }) => [
              styles.reminderButton,
              isSignedIn && styles.reminderButtonActive,
              pressed && onPressSangha && styles.reminderButtonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Open Sangha community feed"
          >
            <Ionicons
              name={isSignedIn ? 'people' : 'people-outline'}
              size={16}
              color={isSignedIn ? COLORS.primary : COLORS.textSecondary}
            />
          </Pressable>

          <Pressable
            onPress={onPressReminders}
            disabled={!onPressReminders}
            hitSlop={6}
            style={({ pressed }) => [
              styles.reminderButton,
              remindersEnabled && styles.reminderButtonActive,
              pressed && onPressReminders && styles.reminderButtonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Configure smart chanting reminders"
          >
            <Ionicons
              name={remindersEnabled ? 'notifications' : 'notifications-outline'}
              size={16}
              color={remindersEnabled ? COLORS.primary : COLORS.textSecondary}
            />
          </Pressable>

          <Pressable
            onPress={onPressSadhana}
            disabled={!onPressSadhana}
            hitSlop={6}
            style={({ pressed }) => [
              styles.sadhanaPill,
              pressed && onPressSadhana && styles.sadhanaPillPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Open Sadhana Log. Current streak: ${streakLabel}, ${totalPoints} points`}
          >
            <View style={styles.pillSegment}>
              <Ionicons
                name="flame"
                size={14}
                color={streakDays > 0 ? COLORS.primary : COLORS.textMuted}
              />
              <Text style={styles.streakText}>{streakLabel}</Text>
            </View>

            <View style={styles.pillDivider} />

            <View style={styles.pillSegment}>
              <Ionicons name="sparkles" size={13} color={COLORS.gold} />
              <Text style={styles.pointsText}>{totalPoints}</Text>
            </View>

            <Ionicons name="calendar-outline" size={14} color={COLORS.textSecondary} />
          </Pressable>
        </View>
      </View>

      <View style={styles.mantraCard}>
        <View style={styles.ornamentRow}>
          <View style={styles.ornamentLine} />
          <View style={styles.ornamentDot} />
          <View style={styles.ornamentLine} />
        </View>

        <Text style={styles.mantraText}>
          {'Hare Krishna Hare Krishna\nKrishna Krishna Hare Hare\nHare Rama Hare Rama\nRama Rama Hare Hare'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: SPACING.sm + 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateColumn: {
    flex: 1,
    gap: 2,
    paddingRight: 8,
  },
  eyebrow: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    letterSpacing: 0.4,
    color: COLORS.gold,
  },
  dateText: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 22,
    lineHeight: 26,
    color: COLORS.textPrimary,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reminderButton: {
    width: 34,
    height: 34,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderButtonActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.goldSoft,
  },
  reminderButtonPressed: {
    backgroundColor: COLORS.goldSoft,
  },
  sadhanaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.goldSoft,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADII.full,
  },
  sadhanaPillPressed: {
    backgroundColor: COLORS.goldSoft,
  },
  pillSegment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pillDivider: {
    width: 1,
    height: 12,
    backgroundColor: COLORS.goldSoft,
  },
  streakText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  pointsText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    color: COLORS.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  mantraCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingVertical: SPACING.sm + 4,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
  },
  ornamentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
    width: 96,
  },
  ornamentLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.goldSoft,
  },
  ornamentDot: {
    width: 5,
    height: 5,
    borderRadius: RADII.full,
    backgroundColor: COLORS.gold,
  },
  mantraText: {
    fontFamily: FONTS.serifMedium,
    fontSize: 17,
    lineHeight: 23,
    textAlign: 'center',
    color: COLORS.textPrimary,
    letterSpacing: 0.2,
  },
});
