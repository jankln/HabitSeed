import { dayOfWeek, type ISODate } from './date';
import type { Habit } from './types';

/**
 * Whether a habit is scheduled on a given calendar day.
 *
 * - `daily`    → every day
 * - `weekdays` → only on the configured weekdays
 * - `weekly`   → every day (it can be done on any day; the weekly *target* is
 *                tracked separately via {@link weeklyProgress})
 */
export function isDueOn(habit: Habit, date: ISODate): boolean {
  if (habit.archived_at) return false;
  switch (habit.frequency) {
    case 'daily':
      return true;
    case 'weekdays':
      return habit.weekdays.includes(dayOfWeek(date));
    case 'weekly':
      return true;
  }
}

/** Active (non-archived) habits scheduled on `date`. */
export function dueHabitsForDay<T extends Habit>(habits: T[], date: ISODate): T[] {
  return habits.filter((h) => isDueOn(h, date));
}

export interface DayProgress {
  done: number;
  total: number;
  /** Fraction in [0, 1]; 1 (a full garden) when nothing is due. */
  ratio: number;
}

/**
 * Daily progress ring data: how many of today's due habits are checked off.
 * `completedHabitIds` is the set of habit ids with a log for `date`.
 */
export function dayProgress(
  habits: Habit[],
  date: ISODate,
  completedHabitIds: ReadonlySet<string>,
): DayProgress {
  const due = dueHabitsForDay(habits, date);
  const done = due.filter((h) => completedHabitIds.has(h.id)).length;
  const total = due.length;
  return { done, total, ratio: total === 0 ? 1 : done / total };
}

export interface WeeklyProgress {
  done: number;
  target: number;
  met: boolean;
}

/**
 * Completions toward a weekly habit's target within the week containing
 * `referenceWeekStart` (a Monday, see `weekStartMonday`).
 */
export function weeklyProgress(
  habit: Habit,
  completionsThisWeek: number,
): WeeklyProgress {
  const target = Math.max(1, habit.target_per_week);
  return {
    done: completionsThisWeek,
    target,
    met: completionsThisWeek >= target,
  };
}
