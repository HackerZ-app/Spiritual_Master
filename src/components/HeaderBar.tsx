import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS, RADII, SPACING } from '@/theme/tokens';

interface HeaderBarProps {
  dateText: string;
  streakDays?: number;
}

export function HeaderBar({ dateText, streakDays = 1 }: HeaderBarProps) {
  const streakLabel = streakDays === 1 ? '1 Day' : `${streakDays} Days`;

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.dateColumn}>
          <Text style={styles.eyebrow}>DAILY JAPA</Text>
          <Text style={styles.dateText}>{dateText}</Text>
        </View>

        <View
          style={styles.streakBadge}
          accessibilityLabel={`Current daily streak: ${streakLabel}`}
        >
          <Ionicons name="flame" size={14} color={COLORS.primary} />
          <Text style={styles.streakText}>{streakLabel}</Text>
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
    gap: 2,
  },
  eyebrow: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: COLORS.gold,
  },
  dateText: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 22,
    lineHeight: 26,
    color: COLORS.textPrimary,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.goldSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.full,
  },
  streakText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    color: COLORS.textPrimary,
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
