import { getSadhanaDateKey } from '@/utils/sadhanaDay';

/**
 * Returns the local calendar date formatted as YYYY-MM-DD.
 * Uses local year/month/day rather than UTC to respect the user's calendar day.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a YYYY-MM-DD key into a local Date at noon (12:00) to avoid DST midnight edge cases.
 */
export function parseDateKey(dateKey: string): Date {
  const [yearStr, monthStr, dayStr] = dateKey.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

/**
 * Shifts a YYYY-MM-DD key by `deltaDays` in local calendar time.
 */
export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + deltaDays);
  return getLocalDateKey(date);
}

/**
 * Returns the whole-day calendar difference (laterKey - earlierKey).
 */
export function diffDaysBetweenKeys(earlierKey: string, laterKey: string): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  const earlier = parseDateKey(earlierKey);
  const later = parseDateKey(laterKey);
  return Math.round((later.getTime() - earlier.getTime()) / msPerDay);
}

/**
 * Formats the active Sadhana day (3:00 AM – 3:00 AM local) cleanly for the header.
 */
export function formatDisplayDate(date: Date = new Date()): string {
  return parseDateKey(getSadhanaDateKey(date)).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Formats a YYYY-MM-DD date key for detail cards (e.g., "Wed, Dec 2, 2026").
 */
export function formatDateKeyLong(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Formats a short month label from a YYYY-MM-DD date key (e.g., "Dec").
 */
export function formatMonthShort(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString(undefined, {
    month: 'short',
  });
}
