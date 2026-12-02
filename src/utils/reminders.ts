import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import {
  NotificationPermissionState,
  REMINDER_WINDOW_ORDER,
  ReminderSettings,
  ReminderWindowConfig,
  ReminderWindowId,
} from '@/types/reminders';

const ANDROID_CHANNEL_ID = 'japa-reminders';
const JAPA_REMINDER_SOURCE = 'japa-smart-reminder';
const ROLLING_HORIZON_DAYS = 7;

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

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: 'Japa Reminders',
      importance: AndroidImportance.DEFAULT,
      vibrationPattern: [0, 200, 120, 200],
      lightColor: '#D97706',
    });
  } catch (error) {
    console.warn('Failed to create Android notification channel:', error);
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
    await ensureAndroidChannel();
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) {
      return 'granted';
    }
    const requested = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: false,
        allowSound: true,
      },
    });
    return requested.granted ? 'granted' : 'denied';
  } catch {
    return 'unavailable';
  }
}

export function formatReminderTime(hour: number, minute: number): string {
  const safeHour = ((hour % 24) + 24) % 24;
  const safeMinute = Math.max(0, Math.min(59, minute));
  const period = safeHour >= 12 ? 'PM' : 'AM';
  const hour12 = safeHour % 12 === 0 ? 12 : safeHour % 12;
  const minuteStr = String(safeMinute).padStart(2, '0');
  return `${hour12}:${minuteStr} ${period}`;
}

export function buildReminderMessage(
  windowId: ReminderWindowId,
  roundsCompleted: number,
  dailyGoal: number,
  currentStreak: number
): { title: string; body: string } {
  const safeGoal = Math.max(1, dailyGoal);
  const safeRounds = Math.max(0, roundsCompleted);
  const remaining = Math.max(0, safeGoal - safeRounds);
  const remainingLabel = `${remaining} ${remaining === 1 ? 'round' : 'rounds'}`;

  switch (windowId) {
    case 'morning':
      return {
        title: 'Morning Japa · Brahma Muhurta',
        body: `Hare Krishna! Begin your morning in stillness — ${safeRounds} of ${safeGoal} ${
          safeGoal === 1 ? 'round' : 'rounds'
        } completed today.`,
      };
    case 'midday':
      return {
        title: 'Midday Japa Check-In',
        body: `Midday pause: You have completed ${safeRounds}/${safeGoal} rounds. Take 7 minutes for 1 more round.`,
      };
    case 'evening':
      return {
        title: 'Evening Sandhya',
        body: `Evening Sandhya: ${remainingLabel} left to reach today's ${safeGoal}-round goal and keep your streak alive.`,
      };
    case 'night':
      return {
        title: 'Night Wind-Down',
        body:
          currentStreak > 0
            ? `Before rest: Only ${remainingLabel} left to protect your ${currentStreak}-day streak!`
            : `Before rest: Only ${remainingLabel} left to complete today's ${safeGoal}-round sadhana.`,
      };
  }
}

export function getNextScheduledWindow(
  settings: ReminderSettings,
  roundsCompleted: number,
  dailyGoal: number,
  now: Date = new Date()
): { window: ReminderWindowConfig; isToday: boolean } | null {
  if (!settings.masterEnabled) return null;

  const enabledWindows = REMINDER_WINDOW_ORDER.map((id) => settings.windows[id])
    .filter((w) => w.enabled)
    .sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute));

  if (enabledWindows.length === 0) return null;

  const goalMetToday = roundsCompleted >= Math.max(1, dailyGoal);
  if (!goalMetToday) {
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const upcomingToday = enabledWindows.find((w) => w.hour * 60 + w.minute > nowMinutes);
    if (upcomingToday) {
      return { window: upcomingToday, isToday: true };
    }
  }

  return { window: enabledWindows[0], isToday: false };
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
  now?: Date;
}): Promise<number> {
  const { settings, roundsCompleted, dailyGoal, currentStreak, now = new Date() } = params;

  await cancelExistingJapaReminders();

  if (Platform.OS === 'web' || !settings.masterEnabled) {
    return 0;
  }

  const permission = await getNotificationPermissionState();
  if (permission !== 'granted') {
    return 0;
  }

  await ensureAndroidChannel();

  const safeGoal = Math.max(1, dailyGoal);
  const goalMetToday = roundsCompleted >= safeGoal;
  const enabledWindows = REMINDER_WINDOW_ORDER.map((id) => settings.windows[id]).filter(
    (w) => w.enabled
  );

  if (enabledWindows.length === 0) {
    return 0;
  }

  let scheduledCount = 0;

  for (let dayOffset = 0; dayOffset < ROLLING_HORIZON_DAYS; dayOffset++) {
    // Smart suppression: cancel/skip today's remaining nudges once daily goal is met
    if (dayOffset === 0 && goalMetToday) {
      continue;
    }

    const dayRounds = dayOffset === 0 ? roundsCompleted : 0;
    const dayStreak = dayOffset === 0 ? currentStreak : goalMetToday ? currentStreak : 0;

    for (const win of enabledWindows) {
      const targetDate = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + dayOffset,
        win.hour,
        win.minute,
        0,
        0
      );

      if (targetDate.getTime() <= now.getTime() + 5000) {
        continue;
      }

      const { title, body } = buildReminderMessage(
        win.id,
        dayRounds,
        safeGoal,
        dayStreak
      );

      try {
        await Notifications.scheduleNotificationAsync({
          content: {
            title,
            body,
            sound: true,
            data: {
              source: JAPA_REMINDER_SOURCE,
              route: '/',
              windowId: win.id,
            },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: targetDate,
            ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {}),
          },
        });
        scheduledCount += 1;
      } catch (error) {
        console.warn(`Failed to schedule ${win.id} reminder:`, error);
      }
    }
  }

  return scheduledCount;
}

export async function scheduleTestReminder(
  roundsCompleted: number,
  dailyGoal: number,
  currentStreak: number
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

  await ensureAndroidChannel();

  const hour = new Date().getHours();
  const activeWindow: ReminderWindowId =
    hour < 11 ? 'morning' : hour < 16 ? 'midday' : hour < 20 ? 'evening' : 'night';

  const { title, body } = buildReminderMessage(
    activeWindow,
    roundsCompleted,
    dailyGoal,
    currentStreak
  );

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Test · ${title}`,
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
        ...(Platform.OS === 'android' ? { channelId: ANDROID_CHANNEL_ID } : {}),
      },
    });
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to schedule test notification.';
    return { ok: false, error: message };
  }
}
