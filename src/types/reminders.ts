export type ReminderWindowId = 'morning' | 'midday' | 'evening' | 'night';

export interface ReminderWindowConfig {
  id: ReminderWindowId;
  label: string;
  subtitle: string;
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

export type NotificationPermissionState = 'granted' | 'denied' | 'undetermined' | 'unavailable';

export const REMINDER_WINDOW_ORDER: ReminderWindowId[] = [
  'morning',
  'midday',
  'evening',
  'night',
];

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  masterEnabled: false,
  windows: {
    morning: {
      id: 'morning',
      label: 'Morning',
      subtitle: 'Brahma Muhurta · Early Start',
      enabled: true,
      hour: 6,
      minute: 0,
    },
    midday: {
      id: 'midday',
      label: 'Midday Check-In',
      subtitle: 'Afternoon Pause',
      enabled: true,
      hour: 13,
      minute: 0,
    },
    evening: {
      id: 'evening',
      label: 'Evening Sandhya',
      subtitle: 'Sunset Stillness',
      enabled: true,
      hour: 18,
      minute: 30,
    },
    night: {
      id: 'night',
      label: 'Night Wind-Down',
      subtitle: 'Before Rest',
      enabled: true,
      hour: 21,
      minute: 30,
    },
  },
  customReminders: [],
};
