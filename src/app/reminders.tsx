import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ReminderTimeModal } from '@/components/ReminderTimeModal';
import { useJapaStorage } from '@/hooks/useJapaStorage';
import { useReminders } from '@/hooks/useReminders';
import { COLORS, FONTS, RADII, SPACING } from '@/theme/tokens';
import { REMINDER_WINDOW_ORDER, ReminderWindowId } from '@/types/reminders';
import { triggerSelectionHaptic } from '@/utils/haptics';
import {
  buildReminderMessage,
  formatReminderTime,
  getNextScheduledWindow,
} from '@/utils/reminders';

const WINDOW_ICONS: Record<ReminderWindowId, keyof typeof Ionicons.glyphMap> = {
  morning: 'sunny-outline',
  midday: 'partly-sunny-outline',
  evening: 'cloudy-night-outline',
  night: 'moon-outline',
};

export default function RemindersScreen() {
  const { completedRoundsToday, dailyGoal, stats } = useJapaStorage();
  const {
    isLoaded,
    settings,
    permissionState,
    setMasterEnabled,
    toggleWindow,
    updateWindowTime,
    sendTestNotification,
  } = useReminders();

  const [editingWindowId, setEditingWindowId] = useState<ReminderWindowId | null>(null);
  const [testFeedback, setTestFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [isSendingTest, setIsSendingTest] = useState(false);

  const goalMetToday = completedRoundsToday >= Math.max(1, dailyGoal);

  const nextWindowInfo = useMemo(
    () => getNextScheduledWindow(settings, completedRoundsToday, dailyGoal),
    [settings, completedRoundsToday, dailyGoal]
  );

  const contextBannerText = useMemo(() => {
    if (goalMetToday) {
      return "Daily goal complete! Today's reminders are paused.";
    }
    if (!settings.masterEnabled) {
      return `${completedRoundsToday} of ${dailyGoal} rounds done today — enable reminders below for gentle nudges.`;
    }
    if (nextWindowInfo) {
      const timeLabel = formatReminderTime(
        nextWindowInfo.window.hour,
        nextWindowInfo.window.minute
      );
      const dayLabel = nextWindowInfo.isToday ? 'today' : 'tomorrow';
      return `${completedRoundsToday} of ${dailyGoal} rounds done today — next gentle reminder set for ${timeLabel} (${dayLabel}).`;
    }
    return 'All 4 reminder windows are currently turned off.';
  }, [goalMetToday, settings.masterEnabled, nextWindowInfo, completedRoundsToday, dailyGoal]);

  const handleBack = () => {
    triggerSelectionHaptic();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handleMasterToggle = async (nextVal: boolean) => {
    triggerSelectionHaptic();
    await setMasterEnabled(nextVal);
  };

  const handleWindowToggle = (id: ReminderWindowId, nextVal: boolean) => {
    triggerSelectionHaptic();
    toggleWindow(id, nextVal);
  };

  const handleTestNotification = async () => {
    if (isSendingTest) return;
    triggerSelectionHaptic();
    setIsSendingTest(true);
    setTestFeedback(null);

    const res = await sendTestNotification();
    setIsSendingTest(false);

    if (res.ok) {
      setTestFeedback({
        ok: true,
        text: 'Test notification scheduled! It will appear in 3 seconds.',
      });
    } else {
      setTestFeedback({
        ok: false,
        text: res.error ?? 'Could not schedule test notification.',
      });
    }
  };

  if (!isLoaded) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  const editingWindow = editingWindowId ? settings.windows[editingWindowId] : null;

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
            <Text style={styles.eyebrow}>SMART NUDGES</Text>
            <Text style={styles.screenTitle}>Reminders</Text>
          </View>

          <View style={styles.topBarSpacer} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {permissionState === 'denied' && Platform.OS !== 'web' ? (
            <View style={styles.permissionBanner}>
              <Ionicons name="warning-outline" size={18} color={COLORS.danger} />
              <View style={styles.permissionCopy}>
                <Text style={styles.permissionTitle}>Notifications Disabled</Text>
                <Text style={styles.permissionSubtitle}>
                  Enable notifications in your device settings to receive daily Japa nudges.
                </Text>
              </View>
              <Pressable
                onPress={() => Linking.openSettings().catch(() => {})}
                style={styles.settingsLinkBtn}
              >
                <Text style={styles.settingsLinkText}>Settings</Text>
              </Pressable>
            </View>
          ) : null}

          {Platform.OS === 'web' ? (
            <View style={styles.webBanner}>
              <Ionicons name="information-circle-outline" size={18} color={COLORS.gold} />
              <Text style={styles.webBannerText}>
                You can configure your reminder schedule here. Scheduled local notifications
                deliver on iOS and Android devices.
              </Text>
            </View>
          ) : null}

          {/* Master Toggle Card */}
          <View style={styles.masterCard}>
            <View style={styles.masterTextCol}>
              <Text style={styles.masterTitle}>Time-Aware Reminders</Text>
              <Text style={styles.masterSubtitle}>
                Gentle nudges that adapt to your daily progress and pause once your goal is met.
              </Text>
            </View>
            <Switch
              value={settings.masterEnabled}
              onValueChange={handleMasterToggle}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor="#FFFFFF"
              accessibilityLabel="Toggle all smart chanting reminders"
            />
          </View>

          {/* Smart Context Banner */}
          <View
            style={[
              styles.contextBanner,
              goalMetToday && styles.contextBannerSuccess,
            ]}
          >
            <Ionicons
              name={goalMetToday ? 'checkmark-circle' : 'notifications-outline'}
              size={18}
              color={goalMetToday ? COLORS.success : COLORS.primary}
            />
            <Text
              style={[
                styles.contextBannerText,
                goalMetToday && styles.contextBannerTextSuccess,
              ]}
            >
              {contextBannerText}
            </Text>
          </View>

          {/* 4 Time Window Cards */}
          <View style={styles.windowsList}>
            {REMINDER_WINDOW_ORDER.map((id) => {
              const win = settings.windows[id];
              const isCardActive = settings.masterEnabled && win.enabled;
              const preview = buildReminderMessage(
                id,
                completedRoundsToday,
                dailyGoal,
                stats.currentStreak
              );

              return (
                <View
                  key={id}
                  style={[styles.windowCard, !isCardActive && styles.windowCardDimmed]}
                >
                  <View style={styles.windowHeader}>
                    <View style={styles.windowTitleRow}>
                      <View
                        style={[
                          styles.windowIconBox,
                          isCardActive && styles.windowIconBoxActive,
                        ]}
                      >
                        <Ionicons
                          name={WINDOW_ICONS[id]}
                          size={18}
                          color={isCardActive ? COLORS.primary : COLORS.textMuted}
                        />
                      </View>
                      <View>
                        <Text style={styles.windowTitle}>{win.label}</Text>
                        <Text style={styles.windowSubtitle}>{win.subtitle}</Text>
                      </View>
                    </View>

                    <Switch
                      value={win.enabled}
                      onValueChange={(val) => handleWindowToggle(id, val)}
                      disabled={!settings.masterEnabled}
                      trackColor={{ false: COLORS.border, true: COLORS.primary }}
                      thumbColor="#FFFFFF"
                      accessibilityLabel={`Toggle ${win.label} reminder`}
                    />
                  </View>

                  <View style={styles.windowControlsRow}>
                    <Pressable
                      onPress={() => {
                        triggerSelectionHaptic();
                        setEditingWindowId(id);
                      }}
                      style={({ pressed }) => [
                        styles.timeChip,
                        pressed && styles.timeChipPressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={`Change ${win.label} reminder time, currently ${formatReminderTime(win.hour, win.minute)}`}
                    >
                      <Ionicons name="time-outline" size={14} color={COLORS.primary} />
                      <Text style={styles.timeChipText}>
                        {formatReminderTime(win.hour, win.minute)}
                      </Text>
                    </Pressable>
                  </View>

                  <Text style={styles.previewCopy}>&ldquo;{preview.body}&rdquo;</Text>
                </View>
              );
            })}
          </View>

          {/* Test Reminder Button */}
          <Pressable
            onPress={handleTestNotification}
            disabled={isSendingTest}
            style={({ pressed }) => [
              styles.testButton,
              pressed && styles.testButtonPressed,
              isSendingTest && styles.testButtonDisabled,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Send Test Notification in 3 seconds"
          >
            <Ionicons name="paper-plane-outline" size={16} color="#FFFFFF" />
            <Text style={styles.testButtonText}>
              {isSendingTest
                ? 'Scheduling Test...'
                : 'Send Test Notification (in 3s)'}
            </Text>
          </Pressable>

          {testFeedback ? (
            <View
              style={[
                styles.feedbackBanner,
                testFeedback.ok ? styles.feedbackSuccess : styles.feedbackError,
              ]}
            >
              <Text
                style={[
                  styles.feedbackText,
                  testFeedback.ok ? styles.feedbackTextSuccess : styles.feedbackTextError,
                ]}
              >
                {testFeedback.text}
              </Text>
            </View>
          ) : null}
        </ScrollView>
      </View>

      <ReminderTimeModal
        visible={editingWindow !== null}
        windowLabel={editingWindow?.label ?? ''}
        initialHour={editingWindow?.hour ?? 6}
        initialMinute={editingWindow?.minute ?? 0}
        onClose={() => setEditingWindowId(null)}
        onSave={(hour, minute) => {
          if (editingWindowId) {
            updateWindowTime(editingWindowId, hour, minute);
          }
        }}
      />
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
  permissionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: RADII.md,
    padding: SPACING.md,
  },
  permissionCopy: {
    flex: 1,
    gap: 2,
  },
  permissionTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    color: COLORS.danger,
  },
  permissionSubtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 16,
    color: COLORS.textSecondary,
  },
  settingsLinkBtn: {
    backgroundColor: COLORS.danger,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.full,
  },
  settingsLinkText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  webBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.goldSoft,
    borderRadius: RADII.md,
    padding: SPACING.md,
  },
  webBannerText: {
    flex: 1,
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
  },
  masterCard: {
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
  masterTextCol: {
    flex: 1,
    gap: 3,
  },
  masterTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  masterSubtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
  },
  contextBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.goldSoft,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 4,
  },
  contextBannerSuccess: {
    backgroundColor: COLORS.successSoft,
    borderColor: COLORS.success,
  },
  contextBannerText: {
    flex: 1,
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textPrimary,
  },
  contextBannerTextSuccess: {
    color: COLORS.success,
  },
  windowsList: {
    gap: SPACING.sm + 4,
  },
  windowCard: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: 10,
  },
  windowCardDimmed: {
    opacity: 0.65,
  },
  windowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  windowTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  windowIconBox: {
    width: 34,
    height: 34,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  windowIconBoxActive: {
    backgroundColor: COLORS.primarySoft,
  },
  windowTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  windowSubtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  windowControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.full,
  },
  timeChipPressed: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  timeChipText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  previewCopy: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 17,
    fontStyle: 'italic',
    color: COLORS.textSecondary,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.md,
    paddingVertical: 14,
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.xs,
  },
  testButtonPressed: {
    backgroundColor: COLORS.primaryAccent,
  },
  testButtonDisabled: {
    opacity: 0.6,
  },
  testButtonText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  feedbackBanner: {
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    borderWidth: 1,
  },
  feedbackSuccess: {
    backgroundColor: COLORS.successSoft,
    borderColor: COLORS.success,
  },
  feedbackError: {
    backgroundColor: COLORS.dangerSoft,
    borderColor: COLORS.danger,
  },
  feedbackText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    textAlign: 'center',
  },
  feedbackTextSuccess: {
    color: COLORS.success,
  },
  feedbackTextError: {
    color: COLORS.danger,
  },
});
