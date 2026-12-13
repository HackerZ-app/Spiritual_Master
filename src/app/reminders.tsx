import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import { ThemedScreenBackground } from '@/components/ThemedScreenBackground';
import { useAppSettings } from '@/hooks/useAppSettings';
import { useJapaStorage } from '@/hooks/useJapaStorage';
import { useReminders } from '@/hooks/useReminders';
import { useVoiceSettings } from '@/hooks/useVoiceSettings';
import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import {
  CustomReminderConfig,
  REMINDER_WINDOW_ORDER,
  ReminderWindowConfig,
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

type MessageModalState =
  | { kind: 'create' }
  | { kind: 'edit-custom'; reminder: CustomReminderConfig }
  | { kind: 'edit-default'; window: ReminderWindowConfig };

export default function RemindersScreen() {
  const { colors } = useTheme();
  const { circleMode } = useAppSettings();
  const { completedRoundsToday, dailyGoal } = useJapaStorage();
  const {
    isLoaded,
    settings,
    permissionState,
    setMasterEnabled,
    toggleWindow,
    updateWindowTime,
    updateWindow,
    addCustomReminder,
    toggleCustomReminder,
    updateCustomReminderTime,
    updateCustomReminder,
    deleteCustomReminder,
    resetDefaultReminders,
    ensurePermission,
    sendTestNotification,
  } = useReminders();
  const { isVoiceMuted } = useVoiceSettings();

  const [timeEditTarget, setTimeEditTarget] = useState<TimeEditTarget | null>(null);
  const [messageModalState, setMessageModalState] =
    useState<MessageModalState | null>(null);
  const [testFeedback, setTestFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [resetFeedbackVisible, setResetFeedbackVisible] = useState(false);

  const hasPromptedPermissionRef = useRef(false);
  const resetFeedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hasCoolShadow = Boolean(colors.cardShadowColor);
  const goalMetToday = completedRoundsToday >= Math.max(1, dailyGoal);

  // Gracefully request Android POST_NOTIFICATIONS / iOS alert permission on first visit
  useEffect(() => {
    if (
      !isLoaded ||
      Platform.OS === 'web' ||
      hasPromptedPermissionRef.current ||
      !settings.masterEnabled ||
      permissionState !== 'undetermined'
    ) {
      return;
    }
    hasPromptedPermissionRef.current = true;
    void ensurePermission();
  }, [ensurePermission, isLoaded, permissionState, settings.masterEnabled]);

  useEffect(() => {
    return () => {
      if (resetFeedbackTimerRef.current) {
        clearTimeout(resetFeedbackTimerRef.current);
      }
    };
  }, []);

  const nextWindowInfo = useMemo(
    () => getNextScheduledWindow(settings, completedRoundsToday, dailyGoal),
    [settings, completedRoundsToday, dailyGoal]
  );

  const contextBannerText = useMemo(() => {
    if (Platform.OS !== 'web' && permissionState === 'denied') {
      return 'Notification permission is off. Allow notifications in device settings to receive daily chanting nudges.';
    }
    if (!settings.masterEnabled) {
      return `${completedRoundsToday} of ${dailyGoal} rounds done today — turn on Daily Reminders below to schedule your 4 motivational nudges.`;
    }
    if (nextWindowInfo) {
      const timeLabel = formatReminderTime(
        nextWindowInfo.hour,
        nextWindowInfo.minute
      );
      const dayLabel = nextWindowInfo.isToday ? 'today' : 'tomorrow';
      return `${completedRoundsToday} of ${dailyGoal} rounds done today — next daily nudge (${nextWindowInfo.label}) is set for ${timeLabel} (${dayLabel}).`;
    }
    return 'All daily reminder slots are currently turned off.';
  }, [
    permissionState,
    settings.masterEnabled,
    nextWindowInfo,
    completedRoundsToday,
    dailyGoal,
  ]);

  const showPermissionDeniedFeedback = () => {
    setTestFeedback({
      ok: false,
      text: 'Notification permission was denied. Please enable Notifications in your device settings to receive daily reminders.',
    });
  };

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
    const ok = await setMasterEnabled(nextVal);
    if (nextVal && !ok && Platform.OS !== 'web') {
      showPermissionDeniedFeedback();
    }
  };

  const handleWindowToggle = async (id: ReminderWindowId, nextVal: boolean) => {
    triggerSelectionHaptic();
    const ok = await toggleWindow(id, nextVal);
    if (nextVal && !ok && Platform.OS !== 'web') {
      showPermissionDeniedFeedback();
    }
  };

  const handleCustomToggle = async (id: string, nextVal: boolean) => {
    triggerSelectionHaptic();
    const ok = await toggleCustomReminder(id, nextVal);
    if (nextVal && !ok && Platform.OS !== 'web') {
      showPermissionDeniedFeedback();
    }
  };

  const handleDeleteCustom = (id: string) => {
    triggerSelectionHaptic();
    deleteCustomReminder(id);
  };

  const handleResetDefaults = async () => {
    triggerSelectionHaptic();
    const ok = await resetDefaultReminders();
    setResetFeedbackVisible(true);
    if (resetFeedbackTimerRef.current) {
      clearTimeout(resetFeedbackTimerRef.current);
    }
    resetFeedbackTimerRef.current = setTimeout(() => {
      setResetFeedbackVisible(false);
      resetFeedbackTimerRef.current = null;
    }, 2400);

    if (!ok && Platform.OS !== 'web') {
      showPermissionDeniedFeedback();
    }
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
          ? 'Voice cues are muted. Enable Voice Cues in Settings to preview "Hare Krishna" audio.'
          : 'Spoke "Hare Krishna" preview! Scheduled daily alerts deliver on iOS and Android.',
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
      <ThemedScreenBackground>
        <SafeAreaView style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </SafeAreaView>
      </ThemedScreenBackground>
    );
  }

  return (
    <ThemedScreenBackground>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
        <View style={styles.container}>
          <View style={styles.topBar}>
            <Pressable
              onPress={handleBack}
              hitSlop={8}
              style={({ pressed }) => [
                styles.backButton,
                {
                  backgroundColor: hasCoolShadow ? colors.surfaceCard : colors.surface,
                  borderColor: colors.cardBorder,
                },
                pressed && { backgroundColor: colors.primarySoft },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Back to Japa Counter"
            >
              <Ionicons name="chevron-back" size={20} color={colors.textPrimary} />
            </Pressable>

            <View style={styles.titleBlock}>
              <Text style={[styles.eyebrow, { color: colors.gold }]}>
                DAILY SADHANA NUDGES
              </Text>
              <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>
                Reminders
              </Text>
            </View>

            <View style={styles.topBarSpacer} />
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: circleMode === 'draggable' ? 180 : SPACING.xl * 2 },
            ]}
          >
            {permissionState === 'denied' && Platform.OS !== 'web' ? (
              <View
                style={[
                  styles.permissionBanner,
                  {
                    backgroundColor: colors.dangerSoft,
                    borderColor: colors.danger,
                  },
                ]}
              >
                <Ionicons name="warning-outline" size={18} color={colors.danger} />
                <View style={styles.permissionCopy}>
                  <Text style={[styles.permissionTitle, { color: colors.danger }]}>
                    Notifications Disabled
                  </Text>
                  <Text
                    style={[styles.permissionSubtitle, { color: colors.textSecondary }]}
                  >
                    Allow notifications in your device settings to receive daily Japa nudges.
                  </Text>
                </View>
                <Pressable
                  onPress={() => Linking.openSettings().catch(() => {})}
                  style={[styles.settingsLinkBtn, { backgroundColor: colors.danger }]}
                >
                  <Text style={styles.settingsLinkText}>Settings</Text>
                </Pressable>
              </View>
            ) : null}

            {Platform.OS === 'web' ? (
              <View
                style={[
                  styles.webBanner,
                  {
                    backgroundColor: colors.surfaceCard,
                    borderColor: colors.goldSoft,
                  },
                ]}
              >
                <Ionicons name="information-circle-outline" size={18} color={colors.gold} />
                <Text style={[styles.webBannerText, { color: colors.textSecondary }]}>
                  You can configure your daily reminder schedule here. Scheduled local
                  notifications deliver on iOS and Android devices.
                </Text>
              </View>
            ) : null}

            {/* Master Toggle Card */}
            <View
              style={[
                styles.masterCard,
                {
                  backgroundColor: colors.surfaceCard,
                  borderColor: colors.cardBorder,
                },
                hasCoolShadow && {
                  shadowColor: colors.cardShadowColor,
                  shadowOpacity: 0.14,
                  shadowRadius: 10,
                  shadowOffset: { width: 0, height: 5 },
                  elevation: 3,
                },
              ]}
            >
              <View style={styles.masterTextCol}>
                <Text style={[styles.masterTitle, { color: colors.textPrimary }]}>
                  Daily Chanting Reminders
                </Text>
                <Text style={[styles.masterSubtitle, { color: colors.textSecondary }]}>
                  Gentle daily nudges with &ldquo;Hare Krishna&rdquo; voice cues when Voice
                  Cues are enabled.
                </Text>
              </View>
              <Switch
                value={settings.masterEnabled}
                onValueChange={handleMasterToggle}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
                accessibilityLabel="Toggle all daily chanting reminders"
              />
            </View>

            {/* Smart Context Banner */}
            <View
              style={[
                styles.contextBanner,
                {
                  backgroundColor: goalMetToday
                    ? colors.successSoft
                    : colors.primarySoft,
                  borderColor: goalMetToday ? colors.success : colors.goldSoft,
                },
              ]}
            >
              <Ionicons
                name={goalMetToday ? 'checkmark-circle' : 'notifications-outline'}
                size={18}
                color={goalMetToday ? colors.success : colors.primary}
              />
              <Text
                style={[
                  styles.contextBannerText,
                  {
                    color: goalMetToday ? colors.success : colors.textPrimary,
                  },
                ]}
              >
                {contextBannerText}
              </Text>
            </View>

            {/* 4 Default Motivational Reminder Cards */}
            <View style={styles.sectionHeaderRow}>
              <View>
                <Text style={[styles.customSectionTitle, { color: colors.textPrimary }]}>
                  Daily Motivational Nudges
                </Text>
                <Text style={[styles.customSectionSubtitle, { color: colors.textSecondary }]}>
                  Tap time or edit icon to customize any reminder
                </Text>
              </View>

              <Pressable
                onPress={handleResetDefaults}
                style={({ pressed }) => [
                  styles.resetDefaultsBtn,
                  {
                    backgroundColor: pressed
                      ? colors.primarySoft
                      : colors.surfaceCard,
                    borderColor: resetFeedbackVisible
                      ? colors.success
                      : colors.border,
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Reset Default Reminders"
              >
                <Ionicons
                  name={resetFeedbackVisible ? 'checkmark-circle-outline' : 'refresh-outline'}
                  size={14}
                  color={resetFeedbackVisible ? colors.success : colors.primary}
                />
                <Text
                  style={[
                    styles.resetDefaultsText,
                    {
                      color: resetFeedbackVisible
                        ? colors.success
                        : colors.textSecondary,
                    },
                  ]}
                >
                  {resetFeedbackVisible ? 'Defaults Restored ✓' : 'Reset Default Reminders'}
                </Text>
              </Pressable>
            </View>

            <View style={styles.windowsList}>
              {REMINDER_WINDOW_ORDER.map((id) => {
                const win = settings.windows[id];
                const isCardActive = settings.masterEnabled && win.enabled;
                const message = buildReminderMessage(win);

                return (
                  <View
                    key={id}
                    style={[
                      styles.windowCard,
                      {
                        backgroundColor: colors.surfaceCard,
                        borderColor: colors.cardBorder,
                      },
                      hasCoolShadow && {
                        shadowColor: colors.cardShadowColor,
                        shadowOpacity: 0.14,
                        shadowRadius: 10,
                        shadowOffset: { width: 0, height: 5 },
                        elevation: 3,
                      },
                      !isCardActive && styles.windowCardDimmed,
                    ]}
                  >
                    <View style={styles.windowHeader}>
                      <View style={styles.windowTitleRow}>
                        <View
                          style={[
                            styles.windowIconBox,
                            {
                              backgroundColor: isCardActive
                                ? colors.primarySoft
                                : colors.surface,
                            },
                          ]}
                        >
                          <Ionicons
                            name={WINDOW_ICONS[id]}
                            size={18}
                            color={isCardActive ? colors.primary : colors.textMuted}
                          />
                        </View>
                        <View style={styles.customTitleCol}>
                          <Text
                            style={[styles.windowTitle, { color: colors.textPrimary }]}
                          >
                            {message.title}
                          </Text>
                          <Text
                            style={[
                              styles.windowSubtitle,
                              { color: colors.textMuted },
                            ]}
                          >
                            {`${win.label} · ${win.subtitle}`}
                          </Text>
                        </View>
                      </View>

                      <Switch
                        value={win.enabled}
                        onValueChange={(val) => handleWindowToggle(id, val)}
                        disabled={!settings.masterEnabled}
                        trackColor={{ false: colors.border, true: colors.primary }}
                        thumbColor="#FFFFFF"
                        accessibilityLabel={`Toggle ${win.label} reminder`}
                      />
                    </View>

                    <Text
                      style={[
                        styles.previewCopy,
                        {
                          color: colors.textSecondary,
                          backgroundColor: colors.surface,
                        },
                      ]}
                    >
                      {message.body}
                    </Text>

                    <View style={styles.customControlsRow}>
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
                          {
                            backgroundColor: pressed
                              ? colors.primarySoft
                              : colors.surface,
                            borderColor: pressed ? colors.primary : colors.border,
                          },
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={`Change ${win.label} reminder time, currently ${formatReminderTime(win.hour, win.minute)}`}
                      >
                        <Ionicons name="time-outline" size={14} color={colors.primary} />
                        <Text
                          style={[styles.timeChipText, { color: colors.textPrimary }]}
                        >
                          {formatReminderTime(win.hour, win.minute)}
                        </Text>
                      </Pressable>

                      <Pressable
                        onPress={() => {
                          triggerSelectionHaptic();
                          setMessageModalState({ kind: 'edit-default', window: win });
                        }}
                        hitSlop={6}
                        style={({ pressed }) => [
                          styles.iconActionBtn,
                          {
                            backgroundColor: pressed
                              ? colors.primarySoft
                              : colors.surface,
                            borderColor: colors.border,
                          },
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={`Edit ${win.label} title, message, and time`}
                      >
                        <Ionicons
                          name="pencil-outline"
                          size={15}
                          color={colors.textSecondary}
                        />
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>

            {/* Custom Reminders Section */}
            <View style={styles.customSection}>
              <View style={styles.customSectionHeader}>
                <View>
                  <Text style={[styles.customSectionTitle, { color: colors.textPrimary }]}>
                    Custom Reminders
                  </Text>
                  <Text
                    style={[
                      styles.customSectionSubtitle,
                      { color: colors.textSecondary },
                    ]}
                  >
                    Personal chanting windows tailored to your day
                  </Text>
                </View>

                <Pressable
                  onPress={() => {
                    triggerSelectionHaptic();
                    setMessageModalState({ kind: 'create' });
                  }}
                  style={({ pressed }) => [
                    styles.addCustomButton,
                    {
                      backgroundColor: pressed
                        ? colors.goldSoft
                        : colors.primarySoft,
                      borderColor: colors.goldSoft,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Add Custom Reminder"
                >
                  <Ionicons name="add" size={16} color={colors.primary} />
                  <Text style={[styles.addCustomText, { color: colors.primary }]}>
                    Add Custom Reminder
                  </Text>
                </Pressable>
              </View>

              {settings.customReminders.length === 0 ? (
                <View
                  style={[
                    styles.emptyCustomCard,
                    {
                      backgroundColor: colors.surfaceCard,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <Ionicons name="alarm-outline" size={20} color={colors.textMuted} />
                  <Text style={[styles.emptyCustomText, { color: colors.textSecondary }]}>
                    No custom reminders yet. Add slots like &ldquo;Lunch Break Japa&rdquo;
                    or &ldquo;Evening Walk&rdquo;.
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
                        style={[
                          styles.windowCard,
                          {
                            backgroundColor: colors.surfaceCard,
                            borderColor: colors.cardBorder,
                          },
                          hasCoolShadow && {
                            shadowColor: colors.cardShadowColor,
                            shadowOpacity: 0.14,
                            shadowRadius: 10,
                            shadowOffset: { width: 0, height: 5 },
                            elevation: 3,
                          },
                          !isCardActive && styles.windowCardDimmed,
                        ]}
                      >
                        <View style={styles.windowHeader}>
                          <View style={styles.windowTitleRow}>
                            <View
                              style={[
                                styles.windowIconBox,
                                {
                                  backgroundColor: isCardActive
                                    ? colors.primarySoft
                                    : colors.surface,
                                },
                              ]}
                            >
                              <Ionicons
                                name="alarm-outline"
                                size={18}
                                color={isCardActive ? colors.primary : colors.textMuted}
                              />
                            </View>
                            <View style={styles.customTitleCol}>
                              <Text
                                style={[
                                  styles.windowTitle,
                                  { color: colors.textPrimary },
                                ]}
                              >
                                {preview.title}
                              </Text>
                              <Text
                                style={[
                                  styles.windowSubtitle,
                                  { color: colors.textMuted },
                                ]}
                              >
                                Custom Reminder
                              </Text>
                            </View>
                          </View>

                          <Switch
                            value={custom.enabled}
                            onValueChange={(val) => handleCustomToggle(custom.id, val)}
                            disabled={!settings.masterEnabled}
                            trackColor={{ false: colors.border, true: colors.primary }}
                            thumbColor="#FFFFFF"
                            accessibilityLabel={`Toggle ${custom.label} reminder`}
                          />
                        </View>

                        <Text
                          style={[
                            styles.previewCopy,
                            {
                              color: colors.textSecondary,
                              backgroundColor: colors.surface,
                            },
                          ]}
                        >
                          {preview.body}
                        </Text>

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
                              {
                                backgroundColor: pressed
                                  ? colors.primarySoft
                                  : colors.surface,
                                borderColor: pressed ? colors.primary : colors.border,
                              },
                            ]}
                            accessibilityRole="button"
                            accessibilityLabel={`Change ${custom.label} reminder time, currently ${formatReminderTime(custom.hour, custom.minute)}`}
                          >
                            <Ionicons name="time-outline" size={14} color={colors.primary} />
                            <Text
                              style={[
                                styles.timeChipText,
                                { color: colors.textPrimary },
                              ]}
                            >
                              {formatReminderTime(custom.hour, custom.minute)}
                            </Text>
                          </Pressable>

                          <View style={styles.customIconActions}>
                            <Pressable
                              onPress={() => {
                                triggerSelectionHaptic();
                                setMessageModalState({
                                  kind: 'edit-custom',
                                  reminder: custom,
                                });
                              }}
                              hitSlop={6}
                              style={({ pressed }) => [
                                styles.iconActionBtn,
                                {
                                  backgroundColor: pressed
                                    ? colors.primarySoft
                                    : colors.surface,
                                  borderColor: colors.border,
                                },
                              ]}
                              accessibilityRole="button"
                              accessibilityLabel={`Edit ${custom.label}`}
                            >
                              <Ionicons
                                name="pencil-outline"
                                size={15}
                                color={colors.textSecondary}
                              />
                            </Pressable>

                            <Pressable
                              onPress={() => handleDeleteCustom(custom.id)}
                              hitSlop={6}
                              style={({ pressed }) => [
                                styles.iconActionBtn,
                                {
                                  borderColor: colors.dangerSoft,
                                  backgroundColor: colors.dangerSoft,
                                },
                                pressed && styles.deleteActionBtnPressed,
                              ]}
                              accessibilityRole="button"
                              accessibilityLabel={`Delete ${custom.label}`}
                            >
                              <Ionicons name="trash-outline" size={15} color={colors.danger} />
                            </Pressable>
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>

            {/* Round Completion Voice Selector */}
            <CompletionVoiceSelector />

            {/* Test Reminder Button */}
            <Pressable
              onPress={handleTestNotification}
              disabled={isSendingTest}
              style={({ pressed }) => [
                styles.testButton,
                {
                  backgroundColor: pressed ? colors.primaryAccent : colors.primary,
                },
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
                  {
                    backgroundColor: testFeedback.ok
                      ? colors.successSoft
                      : colors.dangerSoft,
                    borderColor: testFeedback.ok ? colors.success : colors.danger,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.feedbackText,
                    {
                      color: testFeedback.ok ? colors.success : colors.danger,
                    },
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
          initialMinute={timeEditTarget?.minute ?? 30}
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
          visible={messageModalState !== null}
          mode={messageModalState?.kind === 'create' ? 'create' : 'edit'}
          modalTitle={
            messageModalState?.kind === 'edit-default'
              ? `Edit ${messageModalState.window.label} Reminder`
              : undefined
          }
          modalSubtitle={
            messageModalState?.kind === 'edit-default'
              ? 'Customize the motivational title, message, and daily notification time.'
              : undefined
          }
          requireNote={messageModalState?.kind === 'edit-default'}
          initialLabel={
            messageModalState?.kind === 'edit-default'
              ? messageModalState.window.title
              : messageModalState?.kind === 'edit-custom'
                ? messageModalState.reminder.label
                : ''
          }
          initialNote={
            messageModalState?.kind === 'edit-default'
              ? messageModalState.window.body
              : messageModalState?.kind === 'edit-custom'
                ? messageModalState.reminder.note ?? ''
                : ''
          }
          initialHour={
            messageModalState?.kind === 'edit-default'
              ? messageModalState.window.hour
              : messageModalState?.kind === 'edit-custom'
                ? messageModalState.reminder.hour
                : 15
          }
          initialMinute={
            messageModalState?.kind === 'edit-default'
              ? messageModalState.window.minute
              : messageModalState?.kind === 'edit-custom'
                ? messageModalState.reminder.minute
                : 0
          }
          onClose={() => setMessageModalState(null)}
          onSave={(data) => {
            if (messageModalState?.kind === 'edit-default') {
              updateWindow(messageModalState.window.id, {
                title: data.label,
                body: data.note ?? messageModalState.window.body,
                hour: data.hour,
                minute: data.minute,
              });
            } else if (messageModalState?.kind === 'edit-custom') {
              updateCustomReminder(messageModalState.reminder.id, data);
            } else {
              void addCustomReminder(data).then((permOk) => {
                if (!permOk && Platform.OS !== 'web') {
                  showPermissionDeniedFeedback();
                }
              });
            }
          }}
        />
      </SafeAreaView>
    </ThemedScreenBackground>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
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
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    alignItems: 'center',
  },
  eyebrow: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.4,
  },
  screenTitle: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 24,
    lineHeight: 28,
  },
  topBarSpacer: {
    width: 40,
  },
  scrollContent: {
    gap: SPACING.md,
  },
  permissionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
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
  },
  permissionSubtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 16,
  },
  settingsLinkBtn: {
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
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.md,
  },
  webBannerText: {
    flex: 1,
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 17,
  },
  masterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.md,
  },
  masterTextCol: {
    flex: 1,
    gap: 3,
  },
  masterTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
  },
  masterSubtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 17,
  },
  contextBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 4,
  },
  contextBannerText: {
    flex: 1,
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
    lineHeight: 18,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    flexWrap: 'wrap',
  },
  resetDefaultsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADII.full,
  },
  resetDefaultsText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
  },
  windowsList: {
    gap: SPACING.sm + 4,
  },
  windowCard: {
    borderRadius: RADII.md,
    borderWidth: 1,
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
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  windowTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
  },
  windowSubtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    marginTop: 1,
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
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteActionBtnPressed: {
    opacity: 0.78,
  },
  timeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.full,
  },
  timeChipText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  previewCopy: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    lineHeight: 19,
    borderRadius: RADII.sm,
    paddingHorizontal: 12,
    paddingVertical: 9,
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
  },
  customSectionSubtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
  },
  addCustomButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADII.full,
  },
  addCustomText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
  },
  emptyCustomCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    padding: SPACING.md,
  },
  emptyCustomText: {
    flex: 1,
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 17,
  },
  testButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: RADII.md,
    paddingVertical: 14,
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.xs,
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
  feedbackText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    textAlign: 'center',
  },
});
