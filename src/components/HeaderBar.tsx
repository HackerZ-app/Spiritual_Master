import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';

interface HeaderBarProps {
  dateText: string;
  greeting?: string;
  streakDays?: number;
  totalPoints?: number;
  remindersEnabled?: boolean;
  isSignedIn?: boolean;
  onPressMenu?: () => void;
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
  onPressMenu,
  onPressSadhana,
  onPressReminders,
  onPressSangha,
}: HeaderBarProps) {
  const { colors } = useTheme();
  const streakLabel = streakDays === 1 ? '1 Day' : `${streakDays} Days`;

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.leftCluster}>
          <Pressable
            onPress={onPressMenu}
            disabled={!onPressMenu}
            hitSlop={8}
            style={({ pressed }) => [
              styles.menuButton,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
              pressed && onPressMenu && { backgroundColor: colors.primarySoft },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Open navigation menu"
          >
            <Ionicons name="menu-outline" size={20} color={colors.textPrimary} />
          </Pressable>

          <View style={styles.dateColumn}>
            <Text style={[styles.eyebrow, { color: colors.gold }]} numberOfLines={1}>
              {greeting}
            </Text>
            <Text style={[styles.dateText, { color: colors.textPrimary }]} numberOfLines={1}>
              {dateText}
            </Text>
          </View>
        </View>

        <View style={styles.rightActions}>
          <Pressable
            onPress={onPressSangha}
            disabled={!onPressSangha}
            hitSlop={6}
            style={({ pressed }) => [
              styles.reminderButton,
              {
                backgroundColor: isSignedIn ? colors.primarySoft : colors.surface,
                borderColor: isSignedIn ? colors.goldSoft : colors.border,
              },
              pressed && onPressSangha && { backgroundColor: colors.goldSoft },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Open Sangha community feed"
          >
            <Ionicons
              name={isSignedIn ? 'people' : 'people-outline'}
              size={16}
              color={isSignedIn ? colors.primary : colors.textSecondary}
            />
          </Pressable>

          <Pressable
            onPress={onPressReminders}
            disabled={!onPressReminders}
            hitSlop={6}
            style={({ pressed }) => [
              styles.reminderButton,
              {
                backgroundColor: remindersEnabled ? colors.primarySoft : colors.surface,
                borderColor: remindersEnabled ? colors.goldSoft : colors.border,
              },
              pressed && onPressReminders && { backgroundColor: colors.goldSoft },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Configure smart chanting reminders"
          >
            <Ionicons
              name={remindersEnabled ? 'notifications' : 'notifications-outline'}
              size={16}
              color={remindersEnabled ? colors.primary : colors.textSecondary}
            />
          </Pressable>

          <Pressable
            onPress={onPressSadhana}
            disabled={!onPressSadhana}
            hitSlop={6}
            style={({ pressed }) => [
              styles.sadhanaPill,
              {
                backgroundColor: colors.primarySoft,
                borderColor: colors.goldSoft,
              },
              pressed && onPressSadhana && { backgroundColor: colors.goldSoft },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Open Sadhana Log. Current streak: ${streakLabel}, ${totalPoints} points`}
          >
            <View style={styles.pillSegment}>
              <Ionicons
                name="flame"
                size={14}
                color={streakDays > 0 ? colors.primary : colors.textMuted}
              />
              <Text style={[styles.streakText, { color: colors.textPrimary }]}>
                {streakLabel}
              </Text>
            </View>

            <View style={[styles.pillDivider, { backgroundColor: colors.goldSoft }]} />

            <View style={styles.pillSegment}>
              <Ionicons name="sparkles" size={13} color={colors.gold} />
              <Text style={[styles.pointsText, { color: colors.textSecondary }]}>
                {totalPoints}
              </Text>
            </View>
          </Pressable>
        </View>
      </View>

      <View
        style={[
          styles.mantraCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.borderSubtle,
          },
        ]}
      >
        <View style={styles.ornamentRow}>
          <View style={[styles.ornamentLine, { backgroundColor: colors.goldSoft }]} />
          <View style={[styles.ornamentDot, { backgroundColor: colors.gold }]} />
          <View style={[styles.ornamentLine, { backgroundColor: colors.goldSoft }]} />
        </View>

        <Text style={[styles.mantraText, { color: colors.textPrimary }]}>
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
    gap: 8,
  },
  leftCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  menuButton: {
    width: 36,
    height: 36,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateColumn: {
    flex: 1,
    gap: 1,
    minWidth: 0,
  },
  eyebrow: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    letterSpacing: 0.3,
  },
  dateText: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 20,
    lineHeight: 24,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  reminderButton: {
    width: 34,
    height: 34,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sadhanaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.full,
  },
  pillSegment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pillDivider: {
    width: 1,
    height: 12,
  },
  streakText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  pointsText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  mantraCard: {
    borderRadius: RADII.md,
    borderWidth: 1,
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
  },
  ornamentDot: {
    width: 5,
    height: 5,
    borderRadius: RADII.full,
  },
  mantraText: {
    fontFamily: FONTS.serifMedium,
    fontSize: 17,
    lineHeight: 23,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
});
