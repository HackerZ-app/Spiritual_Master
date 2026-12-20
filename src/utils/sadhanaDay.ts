export const SADHANA_DAY_START_HOUR = 3;

function formatLocalYyyyMmDd(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseYyyyMmDdNoon(dateKey: string): Date {
  const [yearStr, monthStr, dayStr] = dateKey.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

/**
 * Returns the local Sadhana day key (YYYY-MM-DD) where each day runs from
 * 03:00:00 AM to 02:59:59 AM local time.
 */
export function getSadhanaDateKey(date: Date = new Date()): string {
  const shifted = new Date(date.getTime());
  shifted.setHours(shifted.getHours() - SADHANA_DAY_START_HOUR);
  return formatLocalYyyyMmDd(shifted);
}

/**
 * Returns the YYYY-MM-DD key for the Sadhana day immediately preceding
 * the given Date or YYYY-MM-DD key.
 */
export function getPreviousSadhanaDateKey(
  dateOrKey: Date | string = new Date()
): string {
  const currentKey =
    typeof dateOrKey === 'string' ? dateOrKey : getSadhanaDateKey(dateOrKey);
  const date = parseYyyyMmDdNoon(currentKey);
  date.setDate(date.getDate() - 1);
  return formatLocalYyyyMmDd(date);
}

/**
 * Returns true if two Dates fall within the same local 3:00 AM – 3:00 AM Sadhana day.
 */
export function isSameSadhanaDay(a: Date, b: Date): boolean {
  return getSadhanaDateKey(a) === getSadhanaDateKey(b);
}

/**
 * Returns the local Date representing the start (03:00:00.000) of the Sadhana day
 * containing `now`.
 */
export function getSadhanaDayStart(now: Date = new Date()): Date {
  const key = getSadhanaDateKey(now);
  const [yearStr, monthStr, dayStr] = key.split('-');
  return new Date(
    Number(yearStr),
    Number(monthStr) - 1,
    Number(dayStr),
    SADHANA_DAY_START_HOUR,
    0,
    0,
    0
  );
}

/**
 * Calculates milliseconds until the next local 03:00:00 AM rollover.
 */
export function getMsUntilNextSadhanaRollover(now: Date = new Date()): number {
  const nextRollover = new Date(now.getTime());
  nextRollover.setHours(SADHANA_DAY_START_HOUR, 0, 0, 0);
  if (now.getTime() >= nextRollover.getTime()) {
    nextRollover.setDate(nextRollover.getDate() + 1);
  }
  return Math.max(100, nextRollover.getTime() - now.getTime());
}
