'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { habitInputSchema, todayISO } from '@habitseed/core';
import type { TablesInsert } from '@habitseed/supabase';
import { createClient } from '@/lib/supabase/server';

async function requireUserId() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  return { supabase, userId: user.id };
}

/** Check a habit off for today, or undo it if already checked. */
export async function toggleHabit(habitId: string) {
  const { supabase, userId } = await requireUserId();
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
    await supabase
      .from('habit_logs')
      .insert({ habit_id: habitId, user_id: userId, date });
  }

  revalidatePath('/dashboard');
}

export interface CreateHabitState {
  error?: string;
}

/** Create a habit from the dashboard "plant a seed" form. */
export async function createHabit(
  _prev: CreateHabitState,
  formData: FormData,
): Promise<CreateHabitState> {
  const parsed = habitInputSchema.safeParse({
    name: formData.get('name'),
    emoji: formData.get('emoji') || undefined,
    color: formData.get('color') || undefined,
    frequency: formData.get('frequency'),
    weekdays: formData.getAll('weekdays').map((d) => Number(d)),
    target_per_week: Number(formData.get('target_per_week') ?? 1),
    reminder_enabled: formData.get('reminder_enabled') === 'on',
    reminder_time: formData.get('reminder_time') || null,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid habit' };
  }

  const { supabase, userId } = await requireUserId();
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
  if (error) return { error: error.message };

  revalidatePath('/dashboard');
  return {};
}

/** Archive (soft-delete) a habit. */
export async function archiveHabit(habitId: string) {
  const { supabase } = await requireUserId();
  await supabase
    .from('habits')
    .update({ archived_at: new Date().toISOString() })
    .eq('id', habitId);
  revalidatePath('/dashboard');
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}
