/**
 * Date helpers for HabitSeed.
 *
 * All habit scheduling works on calendar days represented as `YYYY-MM-DD`
 * strings (`ISODate`). To stay DST/timezone safe, ISODate strings are parsed
 * at UTC noon and all arithmetic happens in UTC. The only timezone-aware spot
 * is {@link todayISO}, which intentionally reads the user's *local* calendar
 * day so "today" matches what the user sees on their device.
 */

/** A calendar day in `YYYY-MM-DD` form. */
export type ISODate = string;

/** Day of week, 0 = Sunday … 6 = Saturday (matches `Date.getUTCDay`). */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isISODate(value: string): value is ISODate {
  return ISO_DATE_RE.test(value);
}

/** Parse a `YYYY-MM-DD` string into a Date pinned at UTC noon. */
export function parseISODate(date: ISODate): Date {
  if (!isISODate(date)) {
    throw new Error(`Invalid ISODate: "${date}"`);
  }
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0, 0));
}

/** Format a Date's UTC calendar day as `YYYY-MM-DD`. */
export function formatISODate(date: Date): ISODate {
  return date.toISOString().slice(0, 10);
}

/** The user's *local* calendar day as an ISODate. */
export function todayISO(now: Date = new Date()): ISODate {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Return `date` shifted by `days` (may be negative). */
export function addDays(date: ISODate, days: number): ISODate {
  const base = parseISODate(date);
  base.setUTCDate(base.getUTCDate() + days);
  return formatISODate(base);
}

/** Day of week for an ISODate (0 = Sunday). */
export function dayOfWeek(date: ISODate): Weekday {
  return parseISODate(date).getUTCDay() as Weekday;
}

/** Whole-day difference `a - b` (positive when `a` is later). */
export function diffDays(a: ISODate, b: ISODate): number {
  const ms = parseISODate(a).getTime() - parseISODate(b).getTime();
  return Math.round(ms / 86_400_000);
}

/** ISODate of the Monday starting the week that contains `date`. */
export function weekStartMonday(date: ISODate): ISODate {
  const daysSinceMonday = (dayOfWeek(date) + 6) % 7;
  return addDays(date, -daysSinceMonday);
}
