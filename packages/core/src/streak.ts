import { addDays, todayISO, weekStartMonday, type ISODate } from './date';
import { isDueOn } from './schedule';
import type { Habit } from './types';

/**
 * Streak calculation derived from check-off logs. Streaks are never stored;
 * they are computed from the set of completed days so web and mobile always
 * agree.
 *
 * Semantics:
 * - `daily` / `weekdays`: count of consecutive *due* days, ending at the most
 *   recent due day, that were completed. Today is given grace — if today is due
 *   but not yet done, the streak counts up to yesterday rather than breaking.
 * - `weekly`: count of consecutive weeks (ending this week) that met the
 *   per-week target. The current week is given the same grace.
 */

const MAX_LOOKBACK_DAYS = 366 * 5;

function toDateSet(completedDates: Iterable<ISODate>): Set<ISODate> {
  return completedDates instanceof Set ? completedDates : new Set(completedDates);
}

function dailyStreak(habit: Habit, done: Set<ISODate>, today: ISODate): number {
  let streak = 0;
  let cursor = today;

  // Grace for today: an unfinished due day today doesn't break the streak yet.
  if (isDueOn(habit, cursor) && !done.has(cursor)) {
    cursor = addDays(cursor, -1);
  }

  for (let i = 0; i < MAX_LOOKBACK_DAYS; i++) {
    if (isDueOn(habit, cursor)) {
      if (done.has(cursor)) {
        streak++;
      } else {
        break;
      }
    }
    cursor = addDays(cursor, -1);
  }
  return streak;
}

function weeklyCompletionCounts(done: Set<ISODate>): Map<ISODate, number> {
  const counts = new Map<ISODate, number>();
  for (const d of done) {
    const wk = weekStartMonday(d);
    counts.set(wk, (counts.get(wk) ?? 0) + 1);
  }
  return counts;
}

function weeklyStreak(habit: Habit, done: Set<ISODate>, today: ISODate): number {
  const target = Math.max(1, habit.target_per_week);
  const counts = weeklyCompletionCounts(done);
  let streak = 0;
  let week = weekStartMonday(today);

  // Grace for the current week: if not yet met, start counting from last week.
  if ((counts.get(week) ?? 0) < target) {
    week = addDays(week, -7);
  }

  for (let i = 0; i < MAX_LOOKBACK_DAYS / 7; i++) {
    if ((counts.get(week) ?? 0) >= target) {
      streak++;
      week = addDays(week, -7);
    } else {
      break;
    }
  }
  return streak;
}

/** Current streak for a habit given the days it was completed. */
export function currentStreak(
  habit: Habit,
  completedDates: Iterable<ISODate>,
  today: ISODate = todayISO(),
): number {
  const done = toDateSet(completedDates);
  if (done.size === 0) return 0;
  return habit.frequency === 'weekly'
    ? weeklyStreak(habit, done, today)
    : dailyStreak(habit, done, today);
}

/**
 * Longest streak ever, scanning from the first completion up to `today`.
 * Only implemented for daily/weekdays habits; weekly returns the current
 * streak as a reasonable approximation.
 */
export function longestStreak(
  habit: Habit,
  completedDates: Iterable<ISODate>,
  today: ISODate = todayISO(),
): number {
  const done = toDateSet(completedDates);
  if (done.size === 0) return 0;
  if (habit.frequency === 'weekly') {
    return weeklyStreak(habit, done, today);
  }

  const earliest = [...done].sort()[0]!;
  let longest = 0;
  let run = 0;
  let cursor = earliest;

  for (let i = 0; i < MAX_LOOKBACK_DAYS && cursor <= today; i++) {
    if (isDueOn(habit, cursor)) {
      if (done.has(cursor)) {
        run++;
        if (run > longest) longest = run;
      } else {
        run = 0;
      }
    }
    cursor = addDays(cursor, 1);
  }
  return longest;
}
