import 'server-only';
import { addDays, currentStreak, todayISO, type Habit, type ISODate } from '@habitseed/core';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';

export interface HabitView {
  habit: Habit;
  completedDates: ISODate[];
  completedToday: boolean;
  streak: number;
}

export interface DashboardData {
  userEmail: string;
  today: ISODate;
  views: HabitView[];
}

/** Window of history loaded to compute streaks and the weekly strip. */
const HISTORY_DAYS = 120;

/** Load the signed-in user's active habits with derived streak/plant state. */
export async function getDashboard(): Promise<DashboardData | null> {
  if (!isSupabaseConfigured) return null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const today = todayISO();
  const since = addDays(today, -HISTORY_DAYS);

  const [habitsRes, logsRes] = await Promise.all([
    supabase
      .from('habits')
      .select('*')
      .is('archived_at', null)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase.from('habit_logs').select('habit_id, date').gte('date', since),
  ]);

  const habits = (habitsRes.data ?? []) as unknown as Habit[];

  const datesByHabit = new Map<string, ISODate[]>();
  for (const log of logsRes.data ?? []) {
    const list = datesByHabit.get(log.habit_id) ?? [];
    list.push(log.date);
    datesByHabit.set(log.habit_id, list);
  }

  const views: HabitView[] = habits.map((habit) => {
    const completedDates = datesByHabit.get(habit.id) ?? [];
    return {
      habit,
      completedDates,
      completedToday: completedDates.includes(today),
      streak: currentStreak(habit, completedDates, today),
    };
  });

  return { userEmail: user.email ?? '', today, views };
}
