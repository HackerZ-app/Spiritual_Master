import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ShlokaVerseBody, useShlokaActions } from '@/components/DailyShlokaCard';
import { SadhanaHeatmap } from '@/components/SadhanaHeatmap';
import { ShareSanghaModal } from '@/components/ShareSanghaModal';
import { DAILY_SHLOKAS } from '@/constants/dailyShlokas';
import { useAuth } from '@/hooks/useAuth';
import {
  UnlockedShlokaHistoryItem,
  useDailyShloka,
} from '@/hooks/useDailyShloka';
import { useJapaStorage } from '@/hooks/useJapaStorage';
import { COLORS, FONTS, RADII, SPACING } from '@/theme/tokens';
import { DAILY_GOAL_BONUS_POINTS, POINTS_PER_ROUND } from '@/types/japa';
import { formatDateKeyLong } from '@/utils/date';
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

function UnlockedShlokaModalContent({
  item,
  onClose,
}: {
  item: UnlockedShlokaHistoryItem;
  onClose: () => void;
}) {
  const { copied, isSharing, shareFeedback, handleCopyVerse, handleShareToSangha } =
    useShlokaActions(item.shloka);

  return (
    <Pressable style={styles.modalBackdrop} onPress={onClose}>
      <Pressable style={styles.shlokaArchiveDialog} onPress={(e) => e.stopPropagation()}>
        <Text style={styles.shlokaArchiveDate}>
          {formatDateKeyLong(item.dateKey)}
        </Text>
        <ShlokaVerseBody shloka={item.shloka} />
        {shareFeedback ? (
          <Text
            style={[
              styles.shlokaFeedbackText,
              { color: shareFeedback.ok ? COLORS.success : COLORS.textSecondary },
            ]}
          >
            {shareFeedback.text}
          </Text>
        ) : null}
        <View style={styles.modalActions}>
          <Pressable
            onPress={() => void handleCopyVerse()}
            style={({ pressed }) => [
              styles.modalBtn,
              styles.modalCancelBtn,
              pressed && styles.modalCancelPressed,
            ]}
          >
            <Text style={styles.modalCancelText}>
              {copied ? 'Copied ✓' : 'Copy Verse'}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => void handleShareToSangha()}
            disabled={isSharing}
            style={({ pressed }) => [
              styles.modalBtn,
              styles.shlokaShareBtn,
              pressed && styles.shareBtnPressed,
            ]}
          >
            <Text style={styles.modalConfirmText}>
              {isSharing ? 'Sharing...' : 'Share to Sangha'}
            </Text>
          </Pressable>
        </View>
        <Pressable
          onPress={onClose}
          style={({ pressed }) => [
            styles.shlokaCloseBtn,
            pressed && styles.modalCancelPressed,
          ]}
        >
          <Text style={styles.modalCancelText}>Close</Text>
        </Pressable>
      </Pressable>
    </Pressable>
  );
}

export default function SadhanaScreen() {
  const {
    isLoaded,
    dailyRecords,
    dailyGoal,
    lastActiveDate,
    isSadhanaPublic,
    todayRecord,
    stats,
    setSadhanaPublic,
    resetAllLocalData,
  } = useJapaStorage();
  const { unlockedHistory } = useDailyShloka();
  const { user: authUser, resetCloudData, syncSadhanaVisibility: syncVisibility } = useAuth();

  const [shareModalVisible, setShareModalVisible] = useState(false);
  const [resetModalVisible, setResetModalVisible] = useState(false);
  const [selectedShlokaItem, setSelectedShlokaItem] =
    useState<UnlockedShlokaHistoryItem | null>(null);

  const handleBack = () => {
    triggerSelectionHaptic();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handleConfirmResetData = async () => {
    triggerSelectionHaptic();
    await resetAllLocalData();
    if (authUser) {
      await resetCloudData();
    }
    setResetModalVisible(false);
  };

  const handleToggleVisibility = (nextPublic: boolean) => {
    triggerSelectionHaptic();
    setSadhanaPublic(nextPublic);
    if (authUser) {
      void syncVisibility(nextPublic);
    }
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
          <View style={styles.visibilityCard}>
            <View style={styles.visibilityTextCol}>
              <View style={styles.visibilityTitleRow}>
                <Ionicons
                  name={isSadhanaPublic ? 'globe-outline' : 'lock-closed-outline'}
                  size={15}
                  color={isSadhanaPublic ? COLORS.primary : COLORS.gold}
                />
                <Text style={styles.visibilityTitle}>
                  Sadhana Visibility · {isSadhanaPublic ? 'Public' : 'Private'}
                </Text>
              </View>
              <Text style={styles.visibilityHelper}>
                {isSadhanaPublic
                  ? 'Sangha members can tap your name in the feed to view your streak, points, and heatmap.'
                  : 'Only you can see your streak, points, and 12-week heatmap.'}
              </Text>
            </View>
            <Switch
              value={isSadhanaPublic}
              onValueChange={handleToggleVisibility}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor="#FFFFFF"
              accessibilityLabel="Toggle Sadhana visibility between Private and Public"
            />
          </View>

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

          {/* Unlocked Shlokas Archive */}
          <View style={styles.shlokaArchiveCard}>
            <View style={styles.shlokaArchiveHeader}>
              <View style={styles.shlokaArchiveTitleRow}>
                <Ionicons name="book-outline" size={16} color={COLORS.primary} />
                <Text style={styles.rulesTitle}>Unlocked Shlokas</Text>
              </View>
              <View style={styles.shlokaCountPill}>
                <Text style={styles.shlokaCountText}>
                  {`${unlockedHistory.length} / ${DAILY_SHLOKAS.length} Days`}
                </Text>
              </View>
            </View>

            {unlockedHistory.length === 0 ? (
              <Text style={styles.shlokaEmptyText}>
                Complete your daily goal on any Sadhana day to unlock and collect its verse here.
              </Text>
            ) : (
              <View style={styles.shlokaArchiveList}>
                {unlockedHistory.slice(0, 12).map((item) => (
                  <Pressable
                    key={item.dateKey}
                    onPress={() => {
                      triggerSelectionHaptic();
                      setSelectedShlokaItem(item);
                    }}
                    style={({ pressed }) => [
                      styles.shlokaArchiveRow,
                      pressed && styles.shlokaArchiveRowPressed,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={`Read ${item.shloka.reference} unlocked on ${formatDateKeyLong(item.dateKey)}`}
                  >
                    <View style={styles.shlokaArchiveRowText}>
                      <Text style={styles.shlokaArchiveRef}>
                        {`${item.shloka.source} • ${item.shloka.reference}`}
                      </Text>
                      <Text style={styles.shlokaArchiveSnippet} numberOfLines={1}>
                        {item.shloka.translation}
                      </Text>
                    </View>
                    <Text style={styles.shlokaArchiveDateChip}>
                      {item.dateKey}
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={15}
                      color={COLORS.textMuted}
                    />
                  </Pressable>
                ))}
              </View>
            )}
          </View>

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
              • Complete your daily goal on consecutive Sadhana days (3:00 AM – 3:00 AM) to grow your streak.
            </Text>
          </View>

          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              setShareModalVisible(true);
            }}
            style={({ pressed }) => [styles.shareBtn, pressed && styles.shareBtnPressed]}
            accessibilityRole="button"
            accessibilityLabel="Share Progress with Sangha"
          >
            <Ionicons name="share-social-outline" size={16} color="#FFFFFF" />
            <Text style={styles.shareBtnText}>Share Progress with Sangha</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              setResetModalVisible(true);
            }}
            style={({ pressed }) => [styles.resetDataBtn, pressed && styles.resetDataBtnPressed]}
            accessibilityRole="button"
            accessibilityLabel="Reset Local Data"
          >
            <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
            <Text style={styles.resetDataBtnText}>Reset Local Data</Text>
          </Pressable>
        </ScrollView>
      </View>

      <ShareSanghaModal
        visible={shareModalVisible}
        onClose={() => setShareModalVisible(false)}
      />

      <Modal
        visible={selectedShlokaItem !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedShlokaItem(null)}
      >
        {selectedShlokaItem ? (
          <UnlockedShlokaModalContent
            item={selectedShlokaItem}
            onClose={() => setSelectedShlokaItem(null)}
          />
        ) : null}
      </Modal>

      <Modal
        visible={resetModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setResetModalVisible(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setResetModalVisible(false)}>
          <Pressable style={styles.modalDialog} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.modalTitle}>Reset Local Data?</Text>
            <Text style={styles.modalBody}>
              This clears all local bead counts, streaks, points, and Sadhana heatmap records
              from this device. Going forward, only your real chanting rounds will be logged.
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setResetModalVisible(false)}
                style={({ pressed }) => [
                  styles.modalBtn,
                  styles.modalCancelBtn,
                  pressed && styles.modalCancelPressed,
                ]}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleConfirmResetData}
                style={({ pressed }) => [
                  styles.modalBtn,
                  styles.modalConfirmBtn,
                  pressed && styles.modalConfirmPressed,
                ]}
              >
                <Text style={styles.modalConfirmText}>Reset Data</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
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
  visibilityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
  },
  visibilityTextCol: {
    flex: 1,
    gap: 4,
  },
  visibilityTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  visibilityTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  visibilityHelper: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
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
  resetDataBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.md,
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: COLORS.danger,
  },
  resetDataBtnPressed: {
    opacity: 0.85,
  },
  resetDataBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    color: COLORS.danger,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  modalDialog: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  modalTitle: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 24,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  modalBody: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  modalActions: {
    flexDirection: 'row',
    gap: SPACING.sm + 4,
    marginTop: SPACING.xs,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalCancelPressed: {
    backgroundColor: COLORS.borderSubtle,
  },
  modalCancelText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  modalConfirmBtn: {
    backgroundColor: COLORS.danger,
  },
  modalConfirmPressed: {
    opacity: 0.85,
  },
  modalConfirmText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.md,
    backgroundColor: COLORS.primary,
  },
  shareBtnPressed: {
    backgroundColor: COLORS.primaryAccent,
  },
  shareBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  shlokaArchiveCard: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: 10,
  },
  shlokaArchiveHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  shlokaArchiveTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  shlokaCountPill: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.goldSoft,
    borderRadius: RADII.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  shlokaCountText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  shlokaEmptyText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12.5,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  shlokaArchiveList: {
    gap: 8,
  },
  shlokaArchiveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  shlokaArchiveRowPressed: {
    backgroundColor: COLORS.primarySoft,
  },
  shlokaArchiveRowText: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  shlokaArchiveRef: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12.5,
    color: COLORS.textPrimary,
  },
  shlokaArchiveSnippet: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11.5,
    color: COLORS.textSecondary,
  },
  shlokaArchiveDateChip: {
    fontFamily: FONTS.sansMedium,
    fontSize: 10.5,
    color: COLORS.textMuted,
    fontVariant: ['tabular-nums'],
  },
  shlokaArchiveDialog: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    gap: 12,
  },
  shlokaArchiveDate: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    color: COLORS.gold,
    textAlign: 'center',
  },
  shlokaFeedbackText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    textAlign: 'center',
  },
  shlokaShareBtn: {
    backgroundColor: COLORS.primary,
  },
  shlokaCloseBtn: {
    paddingVertical: 10,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
});
