import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AppState, Platform } from 'react-native';

import { useJapaStorage } from '@/hooks/useJapaStorage';
import {
  CustomReminderConfig,
  DEFAULT_REMINDER_SETTINGS,
  NotificationPermissionState,
  REMINDER_WINDOW_ORDER,
  ReminderSettings,
  ReminderWindowConfig,
  ReminderWindowId,
  createDefaultReminderSettings,
} from '@/types/reminders';
import {
  getNotificationPermissionState,
  requestNotificationPermission,
  rescheduleSmartReminders,
  scheduleTestReminder,
} from '@/utils/reminders';

const REMINDERS_STORAGE_KEY = '@japa/reminders_v1';
const MAX_TITLE_LENGTH = 80;
const MAX_BODY_LENGTH = 200;

function clampHour(hour: number): number {
  if (!Number.isFinite(hour)) return 8;
  return Math.max(0, Math.min(23, Math.floor(hour)));
}

function clampMinute(minute: number): number {
  if (!Number.isFinite(minute)) return 0;
  return Math.max(0, Math.min(59, Math.floor(minute)));
}

function sanitizeCustomReminders(rawCustom: unknown): CustomReminderConfig[] {
  if (!Array.isArray(rawCustom)) {
    return [];
  }

  const seenIds = new Set<string>();
  const sanitized: CustomReminderConfig[] = [];

  for (const item of rawCustom) {
    if (!item || typeof item !== 'object') continue;
    const entry = item as Partial<CustomReminderConfig>;
    const id = typeof entry.id === 'string' && entry.id.trim().length > 0 ? entry.id.trim() : null;
    const label =
      typeof entry.label === 'string' && entry.label.trim().length > 0
        ? entry.label.trim().slice(0, MAX_TITLE_LENGTH)
        : null;

    if (!id || !label || seenIds.has(id)) continue;
    seenIds.add(id);

    const note =
      typeof entry.note === 'string' && entry.note.trim().length > 0
        ? entry.note.trim().slice(0, MAX_BODY_LENGTH)
        : undefined;

    sanitized.push({
      id,
      label,
      note,
      enabled: typeof entry.enabled === 'boolean' ? entry.enabled : true,
      hour: typeof entry.hour === 'number' ? clampHour(entry.hour) : 12,
      minute: typeof entry.minute === 'number' ? clampMinute(entry.minute) : 0,
    });
  }

  return sanitized;
}

function sanitizeSettings(raw: unknown): ReminderSettings {
  if (!raw || typeof raw !== 'object') {
    return createDefaultReminderSettings();
  }

  const parsed = raw as Partial<ReminderSettings>;
  const defaults = createDefaultReminderSettings();
  const masterEnabled =
    typeof parsed.masterEnabled === 'boolean'
      ? parsed.masterEnabled
      : defaults.masterEnabled;

  const rawWindows = (parsed.windows ?? {}) as Partial<
    Record<ReminderWindowId, Partial<ReminderWindowConfig>>
  >;
  const windows = { ...defaults.windows };

  for (const id of REMINDER_WINDOW_ORDER) {
    const def = defaults.windows[id];
    const incoming = rawWindows[id];
    if (!incoming || typeof incoming !== 'object') continue;

    const hour = typeof incoming.hour === 'number' ? clampHour(incoming.hour) : def.hour;
    const minute = typeof incoming.minute === 'number' ? clampMinute(incoming.minute) : def.minute;
    const title =
      typeof incoming.title === 'string' && incoming.title.trim().length > 0
        ? incoming.title.trim().slice(0, MAX_TITLE_LENGTH)
        : def.title;
    const body =
      typeof incoming.body === 'string' && incoming.body.trim().length > 0
        ? incoming.body.trim().slice(0, MAX_BODY_LENGTH)
        : def.body;

    windows[id] = {
      ...def,
      title,
      body,
      enabled: typeof incoming.enabled === 'boolean' ? incoming.enabled : def.enabled,
      hour,
      minute,
    };
  }

  return {
    masterEnabled,
    windows,
    customReminders: sanitizeCustomReminders(parsed.customReminders),
  };
}

export interface CustomReminderInput {
  label: string;
  note?: string;
  hour: number;
  minute: number;
}

export interface WindowReminderUpdateInput {
  title: string;
  body: string;
  hour: number;
  minute: number;
}

export interface UseRemindersReturn {
  isLoaded: boolean;
  settings: ReminderSettings;
  permissionState: NotificationPermissionState;
  setMasterEnabled: (enabled: boolean) => Promise<boolean>;
  toggleWindow: (id: ReminderWindowId, enabled: boolean) => Promise<boolean>;
  updateWindowTime: (id: ReminderWindowId, hour: number, minute: number) => void;
  updateWindow: (id: ReminderWindowId, input: WindowReminderUpdateInput) => void;
  addCustomReminder: (input: CustomReminderInput) => Promise<boolean>;
  toggleCustomReminder: (id: string, enabled: boolean) => Promise<boolean>;
  updateCustomReminderTime: (id: string, hour: number, minute: number) => void;
  updateCustomReminder: (id: string, input: CustomReminderInput) => void;
  deleteCustomReminder: (id: string) => void;
  resetDefaultReminders: () => Promise<boolean>;
  ensurePermission: () => Promise<NotificationPermissionState>;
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

  const ensurePermission = useCallback(async (): Promise<NotificationPermissionState> => {
    if (Platform.OS === 'web') {
      setPermissionState('unavailable');
      return 'unavailable';
    }
    const perm = await requestNotificationPermission();
    setPermissionState(perm);
    return perm;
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
        } else {
          const initialDefaults = createDefaultReminderSettings();
          settingsRef.current = initialDefaults;
          setSettings(initialDefaults);
          AsyncStorage.setItem(
            REMINDERS_STORAGE_KEY,
            JSON.stringify(initialDefaults)
          ).catch((error) => {
            console.warn('Failed to persist initial default reminders:', error);
          });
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

  // Dynamically reschedule daily notifications whenever settings, permission, or progress change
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
        console.warn('Failed to reschedule daily reminders:', error);
      });
  }, [
    isLoaded,
    japaLoaded,
    settings,
    permissionState,
    completedRoundsToday,
    dailyGoal,
    stats.currentStreak,
  ]);

  // Refresh permission & reschedule when returning from background (e.g., OS settings)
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

      if (Platform.OS !== 'web') {
        const perm = await ensurePermission();
        if (perm !== 'granted') {
          persistSettings({
            ...settingsRef.current,
            masterEnabled: false,
          });
          return false;
        }
      }

      persistSettings({
        ...settingsRef.current,
        masterEnabled: true,
      });
      return true;
    },
    [ensurePermission, persistSettings]
  );

  const toggleWindow = useCallback(
    async (id: ReminderWindowId, enabled: boolean): Promise<boolean> => {
      if (enabled && Platform.OS !== 'web') {
        const perm = await ensurePermission();
        if (perm !== 'granted') {
          return false;
        }
      }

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
      return true;
    },
    [ensurePermission, persistSettings]
  );

  const updateWindowTime = useCallback(
    (id: ReminderWindowId, hour: number, minute: number) => {
      const safeHour = clampHour(hour);
      const safeMinute = clampMinute(minute);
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

  const updateWindow = useCallback(
    (id: ReminderWindowId, input: WindowReminderUpdateInput) => {
      const defaults = DEFAULT_REMINDER_SETTINGS.windows[id];
      const nextTitle =
        input.title.trim().slice(0, MAX_TITLE_LENGTH) || defaults.title;
      const nextBody =
        input.body.trim().slice(0, MAX_BODY_LENGTH) || defaults.body;
      const current = settingsRef.current;

      persistSettings({
        ...current,
        windows: {
          ...current.windows,
          [id]: {
            ...current.windows[id],
            title: nextTitle,
            body: nextBody,
            hour: clampHour(input.hour),
            minute: clampMinute(input.minute),
          },
        },
      });
    },
    [persistSettings]
  );

  const addCustomReminder = useCallback(
    async (input: CustomReminderInput): Promise<boolean> => {
      const trimmedLabel = input.label.trim().slice(0, MAX_TITLE_LENGTH);
      if (!trimmedLabel) return true;
      const trimmedNote = input.note?.trim().slice(0, MAX_BODY_LENGTH) || undefined;
      const id = `custom_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

      let permissionGranted = true;
      if (Platform.OS !== 'web') {
        const perm = await ensurePermission();
        permissionGranted = perm === 'granted';
      }

      const current = settingsRef.current;
      const nextCustom: CustomReminderConfig = {
        id,
        label: trimmedLabel,
        note: trimmedNote,
        enabled: true,
        hour: clampHour(input.hour),
        minute: clampMinute(input.minute),
      };

      persistSettings({
        ...current,
        customReminders: [...current.customReminders, nextCustom],
      });
      return permissionGranted;
    },
    [ensurePermission, persistSettings]
  );

  const toggleCustomReminder = useCallback(
    async (id: string, enabled: boolean): Promise<boolean> => {
      if (enabled && Platform.OS !== 'web') {
        const perm = await ensurePermission();
        if (perm !== 'granted') {
          return false;
        }
      }

      const current = settingsRef.current;
      persistSettings({
        ...current,
        customReminders: current.customReminders.map((item) =>
          item.id === id ? { ...item, enabled } : item
        ),
      });
      return true;
    },
    [ensurePermission, persistSettings]
  );

  const updateCustomReminderTime = useCallback(
    (id: string, hour: number, minute: number) => {
      const safeHour = clampHour(hour);
      const safeMinute = clampMinute(minute);
      const current = settingsRef.current;
      persistSettings({
        ...current,
        customReminders: current.customReminders.map((item) =>
          item.id === id ? { ...item, hour: safeHour, minute: safeMinute } : item
        ),
      });
    },
    [persistSettings]
  );

  const updateCustomReminder = useCallback(
    (id: string, input: CustomReminderInput) => {
      const trimmedLabel = input.label.trim().slice(0, MAX_TITLE_LENGTH);
      if (!trimmedLabel) return;
      const trimmedNote = input.note?.trim().slice(0, MAX_BODY_LENGTH) || undefined;
      const current = settingsRef.current;
      persistSettings({
        ...current,
        customReminders: current.customReminders.map((item) =>
          item.id === id
            ? {
                ...item,
                label: trimmedLabel,
                note: trimmedNote,
                hour: clampHour(input.hour),
                minute: clampMinute(input.minute),
              }
            : item
        ),
      });
    },
    [persistSettings]
  );

  const deleteCustomReminder = useCallback(
    (id: string) => {
      const current = settingsRef.current;
      persistSettings({
        ...current,
        customReminders: current.customReminders.filter((item) => item.id !== id),
      });
    },
    [persistSettings]
  );

  const resetDefaultReminders = useCallback(async (): Promise<boolean> => {
    const defaults = createDefaultReminderSettings();
    let masterEnabled = true;

    if (Platform.OS !== 'web') {
      const perm = await ensurePermission();
      masterEnabled = perm === 'granted';
    }

    const current = settingsRef.current;
    persistSettings({
      ...current,
      masterEnabled,
      windows: defaults.windows,
    });

    return masterEnabled;
  }, [ensurePermission, persistSettings]);

  const sendTestNotification = useCallback(async () => {
    const result = await scheduleTestReminder(settingsRef.current);
    await refreshPermission();
    return result;
  }, [refreshPermission]);

  return {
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
