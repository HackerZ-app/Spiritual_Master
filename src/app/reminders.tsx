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

import { CompletionVoiceSelector } from '@/components/CompletionVoiceSelector';
import { CustomReminderModal } from '@/components/CustomReminderModal';
import { ReminderTimeModal } from '@/components/ReminderTimeModal';
import { useJapaStorage } from '@/hooks/useJapaStorage';
import { useReminders } from '@/hooks/useReminders';
import { useVoiceSettings } from '@/hooks/useVoiceSettings';
import { COLORS, FONTS, RADII, SPACING } from '@/theme/tokens';
import {
  CustomReminderConfig,
  REMINDER_WINDOW_ORDER,
  ReminderWindowId,
} from '@/types/reminders';
import { triggerSelectionHaptic } from '@/utils/haptics';
import {
  buildCustomReminderMessage,
  buildReminderMessage,
  formatReminderTime,
  getNextScheduledWindow,
} from '@/utils/reminders';
import { speakHareKrishnaReminder } from '@/utils/speech';

const WINDOW_ICONS: Record<ReminderWindowId, keyof typeof Ionicons.glyphMap> = {
  morning: 'sunny-outline',
  midday: 'partly-sunny-outline',
  evening: 'cloudy-night-outline',
  night: 'moon-outline',
};

type TimeEditTarget =
  | { kind: 'default'; id: ReminderWindowId; label: string; hour: number; minute: number }
  | { kind: 'custom'; id: string; label: string; hour: number; minute: number };

export default function RemindersScreen() {
  const { completedRoundsToday, dailyGoal, stats } = useJapaStorage();
  const {
    isLoaded,
    settings,
    permissionState,
    setMasterEnabled,
    toggleWindow,
    updateWindowTime,
    addCustomReminder,
    toggleCustomReminder,
    updateCustomReminderTime,
    updateCustomReminder,
    deleteCustomReminder,
    sendTestNotification,
  } = useReminders();
  const { isVoiceMuted } = useVoiceSettings();

  const [timeEditTarget, setTimeEditTarget] = useState<TimeEditTarget | null>(null);
  const [customModalMode, setCustomModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingCustomReminder, setEditingCustomReminder] =
    useState<CustomReminderConfig | null>(null);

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
        nextWindowInfo.hour,
        nextWindowInfo.minute
      );
      const dayLabel = nextWindowInfo.isToday ? 'today' : 'tomorrow';
      return `${completedRoundsToday} of ${dailyGoal} rounds done today — next gentle reminder (${nextWindowInfo.label}) set for ${timeLabel} (${dayLabel}).`;
    }
    return 'All reminder windows are currently turned off.';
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

  const handleCustomToggle = (id: string, nextVal: boolean) => {
    triggerSelectionHaptic();
    toggleCustomReminder(id, nextVal);
  };

  const handleDeleteCustom = (id: string) => {
    triggerSelectionHaptic();
    deleteCustomReminder(id);
  };

  const handleTestNotification = async () => {
    if (isSendingTest) return;
    triggerSelectionHaptic();
    setIsSendingTest(true);
    setTestFeedback(null);

    if (!isVoiceMuted) {
      speakHareKrishnaReminder().catch(() => {});
    }

    const res = await sendTestNotification();
    setIsSendingTest(false);

    if (res.ok) {
      setTestFeedback({
        ok: true,
        text: 'Test "Hare Krishna" notification scheduled! It will appear in 3 seconds.',
      });
    } else if (Platform.OS === 'web') {
      setTestFeedback({
        ok: true,
        text: isVoiceMuted
          ? 'Voice cues are muted. Unmute in the menu drawer to preview "Hare Krishna" audio.'
          : 'Spoke "Hare Krishna" preview! Scheduled push alerts deliver on iOS and Android.',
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
                Gentle &ldquo;Hare Krishna&rdquo; nudges that adapt to your daily progress and pause once your goal is met.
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

          {/* Round Completion Voice Selector */}
          <CompletionVoiceSelector />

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

          {/* 4 Default Time Window Cards */}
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
                        setTimeEditTarget({
                          kind: 'default',
                          id,
                          label: win.label,
                          hour: win.hour,
                          minute: win.minute,
                        });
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

          {/* Custom Reminders Section */}
          <View style={styles.customSection}>
            <View style={styles.customSectionHeader}>
              <View>
                <Text style={styles.customSectionTitle}>Custom Reminders</Text>
                <Text style={styles.customSectionSubtitle}>
                  Personal chanting windows tailored to your day
                </Text>
              </View>

              <Pressable
                onPress={() => {
                  triggerSelectionHaptic();
                  setEditingCustomReminder(null);
                  setCustomModalMode('create');
                }}
                style={({ pressed }) => [
                  styles.addCustomButton,
                  pressed && styles.addCustomButtonPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel="Add Custom Reminder"
              >
                <Ionicons name="add" size={16} color={COLORS.primary} />
                <Text style={styles.addCustomText}>Add Custom Reminder</Text>
              </Pressable>
            </View>

            {settings.customReminders.length === 0 ? (
              <View style={styles.emptyCustomCard}>
                <Ionicons name="alarm-outline" size={20} color={COLORS.textMuted} />
                <Text style={styles.emptyCustomText}>
                  No custom reminders yet. Add slots like &ldquo;Lunch Break Japa&rdquo; or &ldquo;Evening Walk&rdquo;.
                </Text>
              </View>
            ) : (
              <View style={styles.windowsList}>
                {settings.customReminders.map((custom) => {
                  const isCardActive = settings.masterEnabled && custom.enabled;
                  const preview = buildCustomReminderMessage(
                    custom,
                    completedRoundsToday,
                    dailyGoal
                  );

                  return (
                    <View
                      key={custom.id}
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
                              name="alarm-outline"
                              size={18}
                              color={isCardActive ? COLORS.primary : COLORS.textMuted}
                            />
                          </View>
                          <View style={styles.customTitleCol}>
                            <Text style={styles.windowTitle} numberOfLines={1}>
                              {custom.label}
                            </Text>
                            <Text style={styles.windowSubtitle} numberOfLines={1}>
                              {custom.note ? custom.note : 'Custom Reminder'}
                            </Text>
                          </View>
                        </View>

                        <Switch
                          value={custom.enabled}
                          onValueChange={(val) => handleCustomToggle(custom.id, val)}
                          disabled={!settings.masterEnabled}
                          trackColor={{ false: COLORS.border, true: COLORS.primary }}
                          thumbColor="#FFFFFF"
                          accessibilityLabel={`Toggle ${custom.label} reminder`}
                        />
                      </View>

                      <View style={styles.customControlsRow}>
                        <Pressable
                          onPress={() => {
                            triggerSelectionHaptic();
                            setTimeEditTarget({
                              kind: 'custom',
                              id: custom.id,
                              label: custom.label,
                              hour: custom.hour,
                              minute: custom.minute,
                            });
                          }}
                          style={({ pressed }) => [
                            styles.timeChip,
                            pressed && styles.timeChipPressed,
                          ]}
                          accessibilityRole="button"
                          accessibilityLabel={`Change ${custom.label} reminder time, currently ${formatReminderTime(custom.hour, custom.minute)}`}
                        >
                          <Ionicons name="time-outline" size={14} color={COLORS.primary} />
                          <Text style={styles.timeChipText}>
                            {formatReminderTime(custom.hour, custom.minute)}
                          </Text>
                        </Pressable>

                        <View style={styles.customIconActions}>
                          <Pressable
                            onPress={() => {
                              triggerSelectionHaptic();
                              setEditingCustomReminder(custom);
                              setCustomModalMode('edit');
                            }}
                            hitSlop={6}
                            style={({ pressed }) => [
                              styles.iconActionBtn,
                              pressed && styles.iconActionBtnPressed,
                            ]}
                            accessibilityRole="button"
                            accessibilityLabel={`Edit ${custom.label}`}
                          >
                            <Ionicons
                              name="pencil-outline"
                              size={15}
                              color={COLORS.textSecondary}
                            />
                          </Pressable>

                          <Pressable
                            onPress={() => handleDeleteCustom(custom.id)}
                            hitSlop={6}
                            style={({ pressed }) => [
                              styles.iconActionBtn,
                              styles.deleteActionBtn,
                              pressed && styles.deleteActionBtnPressed,
                            ]}
                            accessibilityRole="button"
                            accessibilityLabel={`Delete ${custom.label}`}
                          >
                            <Ionicons name="trash-outline" size={15} color={COLORS.danger} />
                          </Pressable>
                        </View>
                      </View>

                      <Text style={styles.previewCopy}>&ldquo;{preview.body}&rdquo;</Text>
                    </View>
                  );
                })}
              </View>
            )}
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
        visible={timeEditTarget !== null}
        windowLabel={timeEditTarget?.label ?? ''}
        initialHour={timeEditTarget?.hour ?? 6}
        initialMinute={timeEditTarget?.minute ?? 0}
        onClose={() => setTimeEditTarget(null)}
        onSave={(hour, minute) => {
          if (!timeEditTarget) return;
          if (timeEditTarget.kind === 'default') {
            updateWindowTime(timeEditTarget.id, hour, minute);
          } else {
            updateCustomReminderTime(timeEditTarget.id, hour, minute);
          }
        }}
      />

      <CustomReminderModal
        visible={customModalMode !== null}
        mode={customModalMode ?? 'create'}
        initialLabel={editingCustomReminder?.label ?? ''}
        initialNote={editingCustomReminder?.note ?? ''}
        initialHour={editingCustomReminder?.hour ?? 15}
        initialMinute={editingCustomReminder?.minute ?? 0}
        onClose={() => {
          setCustomModalMode(null);
          setEditingCustomReminder(null);
        }}
        onSave={(data) => {
          if (customModalMode === 'edit' && editingCustomReminder) {
            updateCustomReminder(editingCustomReminder.id, data);
          } else {
            addCustomReminder(data);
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
    minWidth: 0,
  },
  customTitleCol: {
    flex: 1,
    minWidth: 0,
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
  customControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  customIconActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconActionBtn: {
    width: 32,
    height: 32,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconActionBtnPressed: {
    backgroundColor: COLORS.primarySoft,
  },
  deleteActionBtn: {
    borderColor: COLORS.dangerSoft,
    backgroundColor: COLORS.dangerSoft,
  },
  deleteActionBtnPressed: {
    opacity: 0.78,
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
  customSection: {
    gap: SPACING.sm + 4,
    marginTop: SPACING.xs,
  },
  customSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    flexWrap: 'wrap',
  },
  customSectionTitle: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 20,
    color: COLORS.textPrimary,
  },
  customSectionSubtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  addCustomButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.goldSoft,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.full,
  },
  addCustomButtonPressed: {
    backgroundColor: COLORS.goldSoft,
  },
  addCustomText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    color: COLORS.primary,
  },
  emptyCustomCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.border,
    padding: SPACING.md,
  },
  emptyCustomText: {
    flex: 1,
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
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
