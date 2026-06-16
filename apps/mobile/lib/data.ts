import { addDays, currentStreak, todayISO, type Habit, type ISODate } from '@habitseed/core';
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
