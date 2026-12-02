import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';

import { useJapaStorage } from '@/hooks/useJapaStorage';
import {
  DEFAULT_REMINDER_SETTINGS,
  NotificationPermissionState,
  REMINDER_WINDOW_ORDER,
  ReminderSettings,
  ReminderWindowConfig,
  ReminderWindowId,
} from '@/types/reminders';
import {
  getNotificationPermissionState,
  requestNotificationPermission,
  rescheduleSmartReminders,
  scheduleTestReminder,
} from '@/utils/reminders';

const REMINDERS_STORAGE_KEY = '@japa/reminders_v1';

function sanitizeSettings(raw: unknown): ReminderSettings {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_REMINDER_SETTINGS;
  }

  const parsed = raw as Partial<ReminderSettings>;
  const masterEnabled =
    typeof parsed.masterEnabled === 'boolean'
      ? parsed.masterEnabled
      : DEFAULT_REMINDER_SETTINGS.masterEnabled;

  const rawWindows = (parsed.windows ?? {}) as Partial<
    Record<ReminderWindowId, Partial<ReminderWindowConfig>>
  >;
  const windows = { ...DEFAULT_REMINDER_SETTINGS.windows };

  for (const id of REMINDER_WINDOW_ORDER) {
    const def = DEFAULT_REMINDER_SETTINGS.windows[id];
    const incoming = rawWindows[id];
    if (!incoming || typeof incoming !== 'object') continue;

    const hour =
      typeof incoming.hour === 'number' && Number.isFinite(incoming.hour)
        ? Math.max(0, Math.min(23, Math.floor(incoming.hour)))
        : def.hour;
    const minute =
      typeof incoming.minute === 'number' && Number.isFinite(incoming.minute)
        ? Math.max(0, Math.min(59, Math.floor(incoming.minute)))
        : def.minute;

    windows[id] = {
      ...def,
      enabled: typeof incoming.enabled === 'boolean' ? incoming.enabled : def.enabled,
      hour,
      minute,
    };
  }

  return {
    masterEnabled,
    windows,
  };
}

export interface UseRemindersReturn {
  isLoaded: boolean;
  settings: ReminderSettings;
  permissionState: NotificationPermissionState;
  setMasterEnabled: (enabled: boolean) => Promise<boolean>;
  toggleWindow: (id: ReminderWindowId, enabled: boolean) => void;
  updateWindowTime: (id: ReminderWindowId, hour: number, minute: number) => void;
  refreshPermission: () => Promise<NotificationPermissionState>;
  sendTestNotification: () => Promise<{ ok: boolean; error?: string }>;
}

const RemindersContext = createContext<UseRemindersReturn | null>(null);

function useRemindersInternal(): UseRemindersReturn {
  const {
    isLoaded: japaLoaded,
    completedRoundsToday,
    dailyGoal,
    stats,
  } = useJapaStorage();

  const [settings, setSettings] = useState<ReminderSettings>(DEFAULT_REMINDER_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);
  const [permissionState, setPermissionState] =
    useState<NotificationPermissionState>('undetermined');

  const settingsRef = useRef<ReminderSettings>(settings);
  const scheduleChainRef = useRef<Promise<void>>(Promise.resolve());

  const persistSettings = useCallback((next: ReminderSettings) => {
    settingsRef.current = next;
    setSettings(next);
    AsyncStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(next)).catch((error) => {
      console.warn('Failed to persist reminder settings:', error);
    });
  }, []);

  const refreshPermission = useCallback(async (): Promise<NotificationPermissionState> => {
    const status = await getNotificationPermissionState();
    setPermissionState(status);
    return status;
  }, []);

  // Hydrate saved reminder settings & OS permission state
  useEffect(() => {
    let isMounted = true;

    async function hydrate() {
      try {
        const [storedJson, perm] = await Promise.all([
          AsyncStorage.getItem(REMINDERS_STORAGE_KEY),
          getNotificationPermissionState(),
        ]);

        if (!isMounted) return;

        if (storedJson) {
          const sanitized = sanitizeSettings(JSON.parse(storedJson));
          settingsRef.current = sanitized;
          setSettings(sanitized);
        }
        setPermissionState(perm);
      } catch (error) {
        console.warn('Failed to load reminder settings:', error);
      } finally {
        if (isMounted) {
          setIsLoaded(true);
        }
      }
    }

    hydrate();

    return () => {
      isMounted = false;
    };
  }, []);

  // Dynamically reschedule notifications whenever japa progress, goal, streak, or settings change
  useEffect(() => {
    if (!isLoaded || !japaLoaded) return;

    scheduleChainRef.current = scheduleChainRef.current
      .then(async () => {
        await rescheduleSmartReminders({
          settings,
          roundsCompleted: completedRoundsToday,
          dailyGoal,
          currentStreak: stats.currentStreak,
        });
      })
      .catch((error) => {
        console.warn('Failed to reschedule smart reminders:', error);
      });
  }, [isLoaded, japaLoaded, settings, completedRoundsToday, dailyGoal, stats.currentStreak]);

  // Refresh permission & reschedule when returning from background (e.g., OS settings or midnight)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState !== 'active' || !isLoaded || !japaLoaded) return;

      refreshPermission().catch(() => {});
      scheduleChainRef.current = scheduleChainRef.current
        .then(async () => {
          await rescheduleSmartReminders({
            settings: settingsRef.current,
            roundsCompleted: completedRoundsToday,
            dailyGoal,
            currentStreak: stats.currentStreak,
          });
        })
        .catch(() => {});
    });

    return () => {
      subscription.remove();
    };
  }, [isLoaded, japaLoaded, completedRoundsToday, dailyGoal, stats.currentStreak, refreshPermission]);

  const setMasterEnabled = useCallback(
    async (enabled: boolean): Promise<boolean> => {
      if (!enabled) {
        persistSettings({
          ...settingsRef.current,
          masterEnabled: false,
        });
        return true;
      }

      const perm = await requestNotificationPermission();
      setPermissionState(perm);

      if (perm !== 'granted') {
        persistSettings({
          ...settingsRef.current,
          masterEnabled: false,
        });
        return false;
      }

      persistSettings({
        ...settingsRef.current,
        masterEnabled: true,
      });
      return true;
    },
    [persistSettings]
  );

  const toggleWindow = useCallback(
    (id: ReminderWindowId, enabled: boolean) => {
      const current = settingsRef.current;
      persistSettings({
        ...current,
        windows: {
          ...current.windows,
          [id]: {
            ...current.windows[id],
            enabled,
          },
        },
      });
    },
    [persistSettings]
  );

  const updateWindowTime = useCallback(
    (id: ReminderWindowId, hour: number, minute: number) => {
      const safeHour = Math.max(0, Math.min(23, Math.floor(hour)));
      const safeMinute = Math.max(0, Math.min(59, Math.floor(minute)));
      const current = settingsRef.current;
      persistSettings({
        ...current,
        windows: {
          ...current.windows,
          [id]: {
            ...current.windows[id],
            hour: safeHour,
            minute: safeMinute,
          },
        },
      });
    },
    [persistSettings]
  );

  const sendTestNotification = useCallback(async () => {
    const result = await scheduleTestReminder(
      completedRoundsToday,
      dailyGoal,
      stats.currentStreak
    );
    await refreshPermission();
    return result;
  }, [completedRoundsToday, dailyGoal, stats.currentStreak, refreshPermission]);

  return {
    isLoaded,
    settings,
    permissionState,
    setMasterEnabled,
    toggleWindow,
    updateWindowTime,
    refreshPermission,
    sendTestNotification,
  };
}

export function RemindersProvider({ children }: { children: React.ReactNode }) {
  const value = useRemindersInternal();
  return React.createElement(RemindersContext.Provider, { value }, children);
}

export function useReminders(): UseRemindersReturn {
  const ctx = useContext(RemindersContext);
  if (!ctx) {
    throw new Error('useReminders must be used within a RemindersProvider');
  }
  return ctx;
}
