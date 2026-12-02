import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SadhanaHeatmap } from '@/components/SadhanaHeatmap';
import { useJapaStorage } from '@/hooks/useJapaStorage';
import { COLORS, FONTS, RADII, SPACING } from '@/theme/tokens';
import { DAILY_GOAL_BONUS_POINTS, POINTS_PER_ROUND } from '@/types/japa';
import { triggerSelectionHaptic } from '@/utils/haptics';

interface StatTileProps {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  iconBg: string;
  label: string;
  value: string;
  sublabel?: string;
}

function StatTile({ icon, iconColor, iconBg, label, value, sublabel }: StatTileProps) {
  return (
    <View style={styles.statTile}>
      <View style={[styles.statIconBox, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
      {sublabel ? <Text style={styles.statSublabel}>{sublabel}</Text> : null}
    </View>
  );
}

export default function SadhanaScreen() {
  const {
    isLoaded,
    dailyRecords,
    dailyGoal,
    lastActiveDate,
    todayRecord,
    stats,
    seedSampleHistory,
  } = useJapaStorage();

  const handleBack = () => {
    triggerSelectionHaptic();
    router.back();
  };

  const handleSeedSampleHistory = () => {
    triggerSelectionHaptic();
    seedSampleHistory();
  };

  if (!isLoaded) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <Pressable
            onPress={handleBack}
            hitSlop={8}
            style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
            accessibilityRole="button"
            accessibilityLabel="Back to Japa Counter"
          >
            <Ionicons name="chevron-back" size={20} color={COLORS.textPrimary} />
          </Pressable>

          <View style={styles.titleBlock}>
            <Text style={styles.eyebrow}>CONSISTENCY & DEVOTION</Text>
            <Text style={styles.screenTitle}>Sadhana Log</Text>
          </View>

          <View style={styles.topBarSpacer} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.statsGrid}>
            <StatTile
              icon="flame"
              iconColor={COLORS.primary}
              iconBg={COLORS.primarySoft}
              label="Current Streak"
              value={`${stats.currentStreak} ${stats.currentStreak === 1 ? 'Day' : 'Days'}`}
              sublabel={todayRecord.goalMet ? 'Today complete' : 'Meet goal to extend'}
            />
            <StatTile
              icon="trophy"
              iconColor={COLORS.gold}
              iconBg={COLORS.goldSoft}
              label="Longest Streak"
              value={`${stats.longestStreak} ${stats.longestStreak === 1 ? 'Day' : 'Days'}`}
              sublabel={`${stats.daysGoalMet} ${stats.daysGoalMet === 1 ? 'day' : 'days'} goal met`}
            />
            <StatTile
              icon="sparkles"
              iconColor={COLORS.primaryAccent}
              iconBg={COLORS.primarySoft}
              label="Sadhana Points"
              value={stats.totalPoints.toLocaleString()}
              sublabel={`+${todayRecord.pointsEarned} pts today`}
            />
            <StatTile
              icon="flower-outline"
              iconColor={COLORS.success}
              iconBg={COLORS.successSoft}
              label="Total Rounds"
              value={stats.totalRounds.toLocaleString()}
              sublabel={`${(stats.totalRounds * 108).toLocaleString()} mantras`}
            />
          </View>

          <SadhanaHeatmap
            dailyRecords={dailyRecords}
            todayKey={lastActiveDate}
            fallbackGoal={dailyGoal}
          />

          <View style={styles.rulesCard}>
            <View style={styles.rulesHeader}>
              <Ionicons name="ribbon-outline" size={16} color={COLORS.gold} />
              <Text style={styles.rulesTitle}>How Sadhana Points & Streaks Work</Text>
            </View>
            <Text style={styles.rulesItem}>
              • <Text style={styles.rulesStrong}>+{POINTS_PER_ROUND} pts</Text> for every
              completed 108-bead round.
            </Text>
            <Text style={styles.rulesItem}>
              • <Text style={styles.rulesStrong}>+{DAILY_GOAL_BONUS_POINTS} bonus pts</Text>{' '}
              each day you reach your daily round goal.
            </Text>
            <Text style={styles.rulesItem}>
              • Complete your daily goal on consecutive calendar days to grow your streak.
            </Text>
          </View>

          <Pressable
            onPress={handleSeedSampleHistory}
            style={({ pressed }) => [styles.seedButton, pressed && styles.seedButtonPressed]}
            accessibilityRole="button"
            accessibilityLabel="Seed Sample History"
          >
            <Ionicons name="flask-outline" size={16} color={COLORS.primary} />
            <Text style={styles.seedButtonText}>Seed Sample History</Text>
          </Pressable>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: SPACING.md + 4,
    paddingTop: SPACING.sm,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonPressed: {
    backgroundColor: COLORS.primarySoft,
  },
  titleBlock: {
    alignItems: 'center',
  },
  eyebrow: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: COLORS.gold,
  },
  screenTitle: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 24,
    lineHeight: 28,
    color: COLORS.textPrimary,
  },
  topBarSpacer: {
    width: 40,
  },
  scrollContent: {
    gap: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm + 4,
  },
  statTile: {
    width: '47.5%',
    flexGrow: 1,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: 4,
  },
  statIconBox: {
    width: 32,
    height: 32,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  statValue: {
    fontFamily: FONTS.sansBold,
    fontSize: 22,
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  statSublabel: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  rulesCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    padding: SPACING.md,
    gap: 6,
  },
  rulesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  rulesTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  rulesItem: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  rulesStrong: {
    fontFamily: FONTS.sansSemiBold,
    color: COLORS.textPrimary,
  },
  seedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.md,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.goldSoft,
  },
  seedButtonPressed: {
    backgroundColor: COLORS.goldSoft,
  },
  seedButtonText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    color: COLORS.primary,
  },
});
