export type ReminderWindowId = 'morning' | 'midday' | 'evening' | 'night';

export interface ReminderWindowConfig {
  id: ReminderWindowId;
  label: string;
  subtitle: string;
  title: string;
  body: string;
  enabled: boolean;
  hour: number; // 0-23
  minute: number; // 0-59
}

export interface CustomReminderConfig {
  id: string;
  label: string;
  note?: string;
  enabled: boolean;
  hour: number; // 0-23
  minute: number; // 0-59
}

export interface ReminderSettings {
  masterEnabled: boolean;
  windows: Record<ReminderWindowId, ReminderWindowConfig>;
  customReminders: CustomReminderConfig[];
}

export type NotificationPermissionState =
  | 'granted'
  | 'denied'
  | 'undetermined'
  | 'unavailable';

export const REMINDER_WINDOW_ORDER: ReminderWindowId[] = [
  'morning',
  'midday',
  'evening',
  'night',
];

export const DEFAULT_REMINDER_WINDOWS: Record<
  ReminderWindowId,
  ReminderWindowConfig
> = {
  morning: {
    id: 'morning',
    label: 'Morning',
    subtitle: 'Early Start',
    title: 'Feeling Lazy ?? 🌅',
    body: 'Let your soul not regret — chant just 1 round before the day begins.',
    enabled: true,
    hour: 6,
    minute: 30,
  },
  midday: {
    id: 'midday',
    label: 'Midday',
    subtitle: 'Afternoon Pause',
    title: 'Mind Feeling Heavy or Distracted ?? 🌿',
    body: 'Pause the rush for 7 minutes. Chant 1 peaceful round and center your heart.',
    enabled: true,
    hour: 13,
    minute: 30,
  },
  evening: {
    id: 'evening',
    label: 'Evening',
    subtitle: 'Evening Reset',
    title: 'Lost in Endless Scrolling ?? ✨',
    body: 'Trade 7 minutes of noise for real peace — chant 1 round right now.',
    enabled: true,
    hour: 18,
    minute: 30,
  },
  night: {
    id: 'night',
    label: 'Night',
    subtitle: 'Before Sleep',
    title: 'Before You Close Your Eyes Today... 🌙',
    body: "Don't let the day pass without Harinam. Offer 1 grateful round before sleep.",
    enabled: true,
    hour: 21,
    minute: 30,
  },
};

export function createDefaultReminderSettings(): ReminderSettings {
  return {
    masterEnabled: true,
    windows: {
      morning: { ...DEFAULT_REMINDER_WINDOWS.morning },
      midday: { ...DEFAULT_REMINDER_WINDOWS.midday },
      evening: { ...DEFAULT_REMINDER_WINDOWS.evening },
      night: { ...DEFAULT_REMINDER_WINDOWS.night },
    },
    customReminders: [],
  };
}

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings =
  createDefaultReminderSettings();
