import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import type { Habit } from '@habitseed/core';
import { supabase } from './supabase';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/** Ask for notification permission; returns whether it was granted. */
export async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Habit reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

/**
 * Register this device's Expo push token so the server-side evening nudge
 * (Supabase Edge Function) can reach it. Safe to call repeatedly — the
 * push_tokens row is unique per (user_id, token). No-ops on web/simulators or
 * when permission/projectId is unavailable.
 */
export async function registerPushToken(userId: string): Promise<void> {
  if (!userId || Platform.OS === 'web') return;

  const granted = await ensureNotificationPermission();
  if (!granted) return;

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;
  if (!projectId) return; // needs an EAS projectId to mint a token

  try {
    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
    await supabase
      .from('push_tokens')
      .upsert(
        { user_id: userId, platform: 'android', token },
        { onConflict: 'user_id,token' },
      );
  } catch (err) {
    console.warn('Failed to register push token', err);
  }
}

function parseTime(time: string): { hour: number; minute: number } | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (!match) return null;
  return { hour: Number(match[1]), minute: Number(match[2]) };
}

/**
 * Reschedule all local daily reminders to match the user's habits. Cancels any
 * previously scheduled notifications first so edits/deletes are reflected. This
 * runs entirely on-device and needs no server.
 */
export async function syncHabitReminders(habits: Habit[]): Promise<void> {
  const wanted = habits.filter((h) => h.reminder_enabled && h.reminder_time && !h.archived_at);
  if (wanted.length === 0) {
    await Notifications.cancelAllScheduledNotificationsAsync();
    return;
  }

  const granted = await ensureNotificationPermission();
  if (!granted) return;

  await Notifications.cancelAllScheduledNotificationsAsync();

  for (const habit of wanted) {
    const time = parseTime(habit.reminder_time!);
    if (!time) continue;
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `${habit.emoji} ${habit.name}`,
        body: 'Time to water this habit 🌱',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: time.hour,
        minute: time.minute,
      },
    });
  }
}
