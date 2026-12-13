import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import {
  CustomReminderConfig,
  DEFAULT_REMINDER_WINDOWS,
  NotificationPermissionState,
  REMINDER_WINDOW_ORDER,
  ReminderSettings,
  ReminderWindowConfig,
  ReminderWindowId,
} from '@/types/reminders';

const ANDROID_CHANNEL_ID = 'japa-reminders';
export const JAPA_REMINDER_SOURCE = 'japa-smart-reminder';

let handlerConfigured = false;

export function configureNotificationHandler(): void {
  if (Platform.OS === 'web' || handlerConfigured) {
    return;
  }
  handlerConfigured = true;
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  } catch (error) {
    console.warn('Failed to configure notification handler:', error);
  }
}

async function ensureAndroidChannel(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;

  try {
    const existing = await Notifications.getNotificationChannelAsync(ANDROID_CHANNEL_ID);
    if (existing) {
      return true;
    }
  } catch {
    // Continue and attempt channel creation below.
  }

  try {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: 'Japa Reminders',
      importance: AndroidImportance.DEFAULT,
      vibrationPattern: [0, 200, 120, 200],
      lightColor: '#D97706',
    });
    return true;
  } catch {
    // Retry with minimal channel properties for stricter Android/Expo Go bridges.
    try {
      await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
        name: 'Japa Reminders',
        importance: AndroidImportance.DEFAULT,
      });
      return true;
    } catch {
      return false;
    }
  }
}

export async function getNotificationPermissionState(): Promise<NotificationPermissionState> {
  if (Platform.OS === 'web') {
    return 'unavailable';
  }
  try {
    const perms = await Notifications.getPermissionsAsync();
    if (perms.granted) return 'granted';
    if (perms.canAskAgain === false) return 'denied';
    return perms.status === 'denied' ? 'denied' : 'undetermined';
  } catch {
    return 'unavailable';
  }
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (Platform.OS === 'web') {
    return 'unavailable';
  }
  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) {
      await ensureAndroidChannel();
      return 'granted';
    }
    const requested = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: false,
        allowSound: true,
      },
    });
    if (requested.granted) {
      await ensureAndroidChannel();
      return 'granted';
    }
    return 'denied';
  } catch {
    return 'unavailable';
  }
}

export function formatReminderTime(hour: number, minute: number): string {
  const safeHour = ((hour % 24) + 24) % 24;
  const safeMinute = Math.max(0, Math.min(59, minute));
  const period = safeHour >= 12 ? 'PM' : 'AM';
  const hour12 = safeHour % 12 === 0 ? 12 : safeHour % 12;
  const hourStr = String(hour12).padStart(2, '0');
  const minuteStr = String(safeMinute).padStart(2, '0');
  return `${hourStr}:${minuteStr} ${period}`;
}

export function buildReminderMessage(
  win: Pick<ReminderWindowConfig, 'id' | 'title' | 'body'>
): { title: string; body: string } {
  const fallback = DEFAULT_REMINDER_WINDOWS[win.id];
  return {
    title: win.title.trim() || fallback.title,
    body: win.body.trim() || fallback.body,
  };
}

export function buildCustomReminderMessage(
  custom: Pick<CustomReminderConfig, 'label' | 'note'>,
  roundsCompleted: number,
  dailyGoal: number
): { title: string; body: string } {
  const safeGoal = Math.max(1, dailyGoal);
  const safeRounds = Math.max(0, roundsCompleted);
  const remaining = Math.max(0, safeGoal - safeRounds);
  const remainingLabel = `${remaining} ${remaining === 1 ? 'round' : 'rounds'}`;
  const trimmedLabel = custom.label.trim() || 'Hare Krishna';
  const trimmedNote = custom.note?.trim();

  if (trimmedNote) {
    return {
      title: trimmedLabel,
      body: trimmedNote,
    };
  }

  return {
    title: trimmedLabel,
    body:
      remaining > 0
        ? `${remainingLabel} left to reach today's ${safeGoal}-round goal.`
        : `${safeRounds} of ${safeGoal} rounds completed today. Keep chanting joyfully.`,
  };
}

export interface NextReminderTarget {
  label: string;
  hour: number;
  minute: number;
  isToday: boolean;
}

export function getNextScheduledWindow(
  settings: ReminderSettings,
  roundsCompleted: number,
  dailyGoal: number,
  now: Date = new Date()
): NextReminderTarget | null {
  if (!settings.masterEnabled) return null;

  const enabledSlots = [
    ...REMINDER_WINDOW_ORDER.map((id) => ({
      label: settings.windows[id].label,
      enabled: settings.windows[id].enabled,
      hour: settings.windows[id].hour,
      minute: settings.windows[id].minute,
    })),
    ...settings.customReminders.map((custom) => ({
      label: custom.label,
      enabled: custom.enabled,
      hour: custom.hour,
      minute: custom.minute,
    })),
  ]
    .filter((slot) => slot.enabled)
    .sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute));

  if (enabledSlots.length === 0) return null;

  const goalMetToday = roundsCompleted >= Math.max(1, dailyGoal);
  if (!goalMetToday) {
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const upcomingToday = enabledSlots.find((w) => w.hour * 60 + w.minute > nowMinutes);
    if (upcomingToday) {
      return {
        label: upcomingToday.label,
        hour: upcomingToday.hour,
        minute: upcomingToday.minute,
        isToday: true,
      };
    }
  }

  const firstTomorrow = enabledSlots[0];
  return {
    label: firstTomorrow.label,
    hour: firstTomorrow.hour,
    minute: firstTomorrow.minute,
    isToday: false,
  };
}

async function cancelExistingJapaReminders(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    const japaItems = scheduled.filter(
      (item) => item.content?.data?.source === JAPA_REMINDER_SOURCE
    );
    await Promise.all(
      japaItems.map((item) =>
        Notifications.cancelScheduledNotificationAsync(item.identifier).catch(() => {})
      )
    );
  } catch (error) {
    console.warn('Failed to cancel existing Japa reminders:', error);
  }
}

export async function rescheduleSmartReminders(params: {
  settings: ReminderSettings;
  roundsCompleted: number;
  dailyGoal: number;
  currentStreak: number;
}): Promise<number> {
  const { settings, roundsCompleted, dailyGoal } = params;

  await cancelExistingJapaReminders();

  if (Platform.OS === 'web' || !settings.masterEnabled) {
    return 0;
  }

  const permission = await getNotificationPermissionState();
  if (permission !== 'granted') {
    return 0;
  }

  const hasChannel = await ensureAndroidChannel();
  const safeGoal = Math.max(1, dailyGoal);

  const enabledDefaultWindows = REMINDER_WINDOW_ORDER.map((id) => settings.windows[id]).filter(
    (w) => w.enabled
  );
  const enabledCustomReminders = settings.customReminders.filter((c) => c.enabled);

  if (enabledDefaultWindows.length === 0 && enabledCustomReminders.length === 0) {
    return 0;
  }

  const dailySlots = [
    ...enabledDefaultWindows.map((win) => ({
      key: win.id,
      hour: win.hour,
      minute: win.minute,
      message: buildReminderMessage(win),
      data: {
        source: JAPA_REMINDER_SOURCE,
        route: '/',
        windowId: win.id,
      },
    })),
    ...enabledCustomReminders.map((custom) => ({
      key: custom.id,
      hour: custom.hour,
      minute: custom.minute,
      message: buildCustomReminderMessage(custom, roundsCompleted, safeGoal),
      data: {
        source: JAPA_REMINDER_SOURCE,
        route: '/',
        customId: custom.id,
      },
    })),
  ];

  let scheduledCount = 0;

  for (const slot of dailySlots) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: slot.message.title,
          body: slot.message.body,
          sound: true,
          data: slot.data,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: slot.hour,
          minute: slot.minute,
          ...(Platform.OS === 'android' && hasChannel ? { channelId: ANDROID_CHANNEL_ID } : {}),
        },
      });
      scheduledCount += 1;
    } catch (error) {
      console.warn(`Failed to schedule daily ${slot.key} reminder:`, error);
    }
  }

  return scheduledCount;
}

export async function scheduleTestReminder(
  settings?: ReminderSettings
): Promise<{ ok: boolean; error?: string }> {
  if (Platform.OS === 'web') {
    return {
      ok: false,
      error: 'Local notifications are not supported in the web browser. Test on iOS or Android.',
    };
  }

  const permission = await requestNotificationPermission();
  if (permission !== 'granted') {
    return {
      ok: false,
      error: 'Notification permission is denied. Please enable it in device settings.',
    };
  }

  const hasChannel = await ensureAndroidChannel();

  const hour = new Date().getHours();
  const activeWindow: ReminderWindowId =
    hour < 11 ? 'morning' : hour < 16 ? 'midday' : hour < 20 ? 'evening' : 'night';

  const winConfig = settings?.windows[activeWindow] ?? DEFAULT_REMINDER_WINDOWS[activeWindow];
  const { title, body } = buildReminderMessage(winConfig);

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
        data: {
          source: JAPA_REMINDER_SOURCE,
          route: '/',
          windowId: activeWindow,
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 3,
        repeats: false,
        ...(Platform.OS === 'android' && hasChannel ? { channelId: ANDROID_CHANNEL_ID } : {}),
      },
    });
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to schedule test notification.';
    return { ok: false, error: message };
  }
}
