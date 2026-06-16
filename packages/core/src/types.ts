import type { ISODate, Weekday } from './date';

/**
 * Domain types for HabitSeed. These mirror the Supabase tables but are kept
 * hand-written and platform-neutral so both apps and the pure logic in this
 * package depend on them. The generated `Database` row types live in
 * `@habitseed/supabase`; map those to these at the data-access boundary.
 */

export type Frequency = 'daily' | 'weekdays' | 'weekly';

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  /** Single emoji used as the habit's seed/plant glyph. */
  emoji: string;
  /** Hex color `#rrggbb` used for the habit's accent. */
  color: string;
  frequency: Frequency;
  /** Active weekdays when `frequency === 'weekdays'`. */
  weekdays: Weekday[];
  /** Target completions per week when `frequency === 'weekly'`. */
  target_per_week: number;
  /** Local reminder time `HH:mm`, or null when disabled. */
  reminder_time: string | null;
  reminder_enabled: boolean;
  sort_order: number;
  created_at: string;
  archived_at: string | null;
}

export interface HabitLog {
  id: string;
  habit_id: string;
  user_id: string;
  /** Calendar day the habit was checked off. */
  date: ISODate;
  /** Completion magnitude; 1 for a simple check-off. */
  value: number;
  created_at: string;
}

export interface Profile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
}
