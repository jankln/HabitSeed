import {
  addDays,
  currentStreak,
  habitInputSchema,
  todayISO,
  type Habit,
  type HabitInput,
  type ISODate,
} from '@habitseed/core';
import type { TablesInsert } from '@habitseed/supabase';
import { supabase } from './supabase';

export interface HabitView {
  habit: Habit;
  completedDates: ISODate[];
  completedToday: boolean;
  streak: number;
}

const HISTORY_DAYS = 120;

/** Load active habits with derived streaks for the signed-in user. */
export async function loadHabitViews(): Promise<HabitView[]> {
  const today = todayISO();
  const since = addDays(today, -HISTORY_DAYS);

  const [habitsRes, logsRes] = await Promise.all([
    supabase
      .from('habits')
      .select('*')
      .is('archived_at', null)
      .order('sort_order', { ascending: true }),
    supabase.from('habit_logs').select('habit_id, date').gte('date', since),
  ]);

  const habits = (habitsRes.data ?? []) as unknown as Habit[];
  const datesByHabit = new Map<string, ISODate[]>();
  for (const log of logsRes.data ?? []) {
    const list = datesByHabit.get(log.habit_id) ?? [];
    list.push(log.date);
    datesByHabit.set(log.habit_id, list);
  }

  return habits.map((habit) => {
    const completedDates = datesByHabit.get(habit.id) ?? [];
    return {
      habit,
      completedDates,
      completedToday: completedDates.includes(today),
      streak: currentStreak(habit, completedDates, today),
    };
  });
}

/** Toggle today's check-off for a habit. */
export async function toggleHabit(habitId: string, userId: string): Promise<void> {
  const date = todayISO();
  const { data: existing } = await supabase
    .from('habit_logs')
    .select('id')
    .eq('habit_id', habitId)
    .eq('date', date)
    .maybeSingle();

  if (existing) {
    await supabase.from('habit_logs').delete().eq('id', existing.id);
  } else {
    await supabase.from('habit_logs').insert({ habit_id: habitId, user_id: userId, date });
  }
}

/**
 * Validate raw form values with the shared core schema and create a habit for
 * the signed-in user. Returns a per-field/first error message on failure so the
 * mobile form can render it, mirroring the web `createHabit` server action.
 */
export async function createHabit(
  userId: string,
  raw: Partial<HabitInput>,
): Promise<{ error?: string }> {
  const parsed = habitInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid habit' };
  }

  const input = parsed.data;
  const row: TablesInsert<'habits'> = {
    user_id: userId,
    name: input.name,
    emoji: input.emoji,
    color: input.color,
    frequency: input.frequency,
    weekdays: input.weekdays,
    target_per_week: input.target_per_week,
    reminder_enabled: input.reminder_enabled,
    reminder_time: input.reminder_time,
  };

  const { error } = await supabase.from('habits').insert(row);
  return error ? { error: error.message } : {};
}

/** Archive (soft-delete) a habit so it drops off the dashboard. */
export async function archiveHabit(habitId: string): Promise<void> {
  await supabase
    .from('habits')
    .update({ archived_at: new Date().toISOString() })
    .eq('id', habitId);
}
