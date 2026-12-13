import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppUpdates } from '@/hooks/useAppUpdates';
import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';

interface HeaderBarProps {
  dateText: string;
  greeting?: string;
  streakDays?: number;
  totalPoints?: number;
  hasUpdate?: boolean;
  onPressMenu?: () => void;
  onPressSadhana?: () => void;
}

export function HeaderBar({
  dateText,
  greeting = 'Hare Krishna',
  streakDays = 0,
  totalPoints = 0,
  hasUpdate,
  onPressMenu,
  onPressSadhana,
}: HeaderBarProps) {
  const { theme, colors } = useTheme();
  const { hasUpdate: hookHasUpdate } = useAppUpdates();
  const showUpdateDot = hasUpdate ?? hookHasUpdate;
  const streakLabel = streakDays === 1 ? '1 Day' : `${streakDays} Days`;
  const isTulsiSky = theme.id === 'tulsi-sky';
  const hasCoolShadow = Boolean(colors.cardShadowColor);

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
                backgroundColor: isTulsiSky ? colors.surfaceCard : colors.surface,
                borderColor: colors.cardBorder,
              },
              hasCoolShadow && {
                shadowColor: colors.cardShadowColor,
                shadowOpacity: 0.16,
                shadowRadius: 8,
                shadowOffset: { width: 0, height: 4 },
                elevation: 3,
              },
              pressed && onPressMenu && { backgroundColor: colors.primarySoft },
            ]}
            accessibilityRole="button"
            accessibilityLabel={
              showUpdateDot
                ? 'Open navigation menu, app update ready'
                : 'Open navigation menu'
            }
          >
            <Ionicons name="menu-outline" size={20} color={colors.textPrimary} />
            {showUpdateDot ? (
              <View
                style={[
                  styles.updateDot,
                  {
                    backgroundColor: isTulsiSky ? colors.accentPrimary : colors.primary,
                    borderColor: isTulsiSky ? colors.surfaceCard : colors.surface,
                  },
                ]}
              />
            ) : null}
          </Pressable>

          <View style={styles.dateColumn}>
            <Text
              style={[
                styles.eyebrow,
                { color: isTulsiSky ? colors.accentPrimary : colors.gold },
              ]}
              numberOfLines={1}
            >
              {greeting}
            </Text>
            <Text
              style={[styles.dateText, { color: colors.textPrimary }]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.85}
            >
              {dateText}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={onPressSadhana}
          disabled={!onPressSadhana}
          hitSlop={6}
          style={({ pressed }) => [
            styles.sadhanaPill,
            {
              backgroundColor: isTulsiSky
                ? colors.accentPrimary
                : colors.primarySoft,
              borderColor: isTulsiSky ? colors.accentSecondary : colors.goldSoft,
            },
            hasCoolShadow && {
              shadowColor: colors.cardShadowColor,
              shadowOpacity: 0.2,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 4 },
              elevation: 3,
            },
            pressed &&
              onPressSadhana && {
                backgroundColor: isTulsiSky
                  ? colors.accentSecondary
                  : colors.goldSoft,
              },
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Open Sadhana Log. Current streak: ${streakLabel}, ${totalPoints} points`}
        >
          <View style={styles.pillSegment}>
            <Ionicons
              name="flame"
              size={14}
              color={
                isTulsiSky
                  ? '#F3E7D4'
                  : streakDays > 0
                    ? colors.primary
                    : colors.textMuted
              }
            />
            <Text
              style={[
                styles.streakText,
                { color: isTulsiSky ? colors.textOnAccent : colors.textPrimary },
              ]}
            >
              {streakLabel}
            </Text>
          </View>

          <View
            style={[
              styles.pillDivider,
              {
                backgroundColor: isTulsiSky
                  ? 'rgba(250, 248, 243, 0.28)'
                  : colors.goldSoft,
              },
            ]}
          />

          <View style={styles.pillSegment}>
            <Ionicons
              name="sparkles"
              size={13}
              color={isTulsiSky ? '#D4BD9E' : colors.gold}
            />
            <Text
              style={[
                styles.pointsText,
                { color: isTulsiSky ? colors.textOnAccent : colors.textSecondary },
              ]}
            >
              {totalPoints}
            </Text>
          </View>
        </Pressable>
      </View>

      <View
        style={[
          styles.mantraCard,
          {
            backgroundColor: hasCoolShadow ? colors.surfaceCard : colors.surface,
            borderColor: hasCoolShadow ? colors.cardBorder : colors.borderSubtle,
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
    gap: 10,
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
    flexShrink: 0,
    position: 'relative',
  },
  updateDot: {
    position: 'absolute',
    top: 1,
    right: 1,
    width: 9,
    height: 9,
    borderRadius: RADII.full,
    borderWidth: 1.5,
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
  sadhanaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.full,
    flexShrink: 0,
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
