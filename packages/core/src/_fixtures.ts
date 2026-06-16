import type { Habit } from './types';
import type { Weekday } from './date';

/** Build a habit with sensible defaults for tests. */
export function makeHabit(overrides: Partial<Habit> = {}): Habit {
  return {
    id: 'h1',
    user_id: 'u1',
    name: 'Drink water',
    emoji: '🌱',
    color: '#2f9e44',
    frequency: 'daily',
    weekdays: [] as Weekday[],
    target_per_week: 1,
    reminder_time: null,
    reminder_enabled: false,
    sort_order: 0,
    created_at: '2026-01-01T00:00:00.000Z',
    archived_at: null,
    ...overrides,
  };
}
