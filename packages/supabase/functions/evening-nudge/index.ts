// Supabase Edge Function: evening "you still have X habits left" nudge.
//
// Runs on a cron (see packages/supabase/migrations/0002_cron_evening_nudge.sql).
// For every user it counts the habits that are *due today* but not yet checked
// off, then sends one Expo push per registered Android device. Web Push (VAPID)
// is a deliberate later iteration — see the note near sendExpoPush.
//
// This runs on Deno with the service-role key, so it bypasses RLS and sees all
// users' rows in a single pass. It is therefore NOT exposed to end users; the
// cron caller authenticates with the function's secret.

import { createClient } from 'jsr:@supabase/supabase-js@2';

type Frequency = 'daily' | 'weekdays' | 'weekly';

interface HabitRow {
  id: string;
  user_id: string;
  frequency: Frequency;
  weekdays: number[];
  archived_at: string | null;
}

interface LogRow {
  habit_id: string;
  user_id: string;
}

interface PushTokenRow {
  user_id: string;
  platform: 'android' | 'web';
  token: string;
}

/** The cron-configured timezone whose local day defines "today". */
const TIMEZONE = Deno.env.get('NUDGE_TIMEZONE') ?? 'UTC';

/** Local calendar day (YYYY-MM-DD) and weekday (0 = Sunday) in TIMEZONE. */
function localToday(): { date: string; weekday: number } {
  const now = new Date();
  const date = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now); // en-CA yields YYYY-MM-DD
  const weekdayName = new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE,
    weekday: 'short',
  }).format(now);
  const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(weekdayName);
  return { date, weekday };
}

/** Mirror of @habitseed/core `isDueOn` — kept tiny so Deno needs no bundler. */
function isDueToday(habit: HabitRow, weekday: number): boolean {
  if (habit.archived_at) return false;
  if (habit.frequency === 'weekdays') return habit.weekdays.includes(weekday);
  return true; // daily + weekly are "doable" every day
}

/** Send a batch of Expo push messages. Expo accepts up to 100 per request. */
async function sendExpoPush(
  messages: { to: string; title: string; body: string }[],
): Promise<void> {
  if (messages.length === 0) return;
  // Web Push (VAPID) would go here for platform === 'web'; it needs the user's
  // PushSubscription + a VAPID keypair and is intentionally out of scope for
  // this first server-nudge iteration.
  for (let i = 0; i < messages.length; i += 100) {
    const chunk = messages.slice(i, i + 100);
    const res = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(chunk),
    });
    if (!res.ok) {
      console.error('Expo push failed', res.status, await res.text());
    }
  }
}

Deno.serve(async () => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceKey) {
    return new Response('Missing Supabase env', { status: 500 });
  }

  const supabase = createClient(supabaseUrl, serviceKey);
  const { date, weekday } = localToday();

  const [habitsRes, logsRes, tokensRes] = await Promise.all([
    supabase
      .from('habits')
      .select('id, user_id, frequency, weekdays, archived_at')
      .is('archived_at', null),
    supabase.from('habit_logs').select('habit_id, user_id').eq('date', date),
    supabase.from('push_tokens').select('user_id, platform, token').eq('platform', 'android'),
  ]);

  if (habitsRes.error || logsRes.error || tokensRes.error) {
    console.error(habitsRes.error ?? logsRes.error ?? tokensRes.error);
    return new Response('Query failed', { status: 500 });
  }

  const habits = (habitsRes.data ?? []) as HabitRow[];
  const logs = (logsRes.data ?? []) as LogRow[];
  const tokens = (tokensRes.data ?? []) as PushTokenRow[];

  const completedToday = new Set(logs.map((l) => l.habit_id));

  // Count remaining due-but-unchecked habits per user.
  const remainingByUser = new Map<string, number>();
  for (const habit of habits) {
    if (!isDueToday(habit, weekday)) continue;
    if (completedToday.has(habit.id)) continue;
    remainingByUser.set(habit.user_id, (remainingByUser.get(habit.user_id) ?? 0) + 1);
  }

  const messages: { to: string; title: string; body: string }[] = [];
  for (const { user_id, token } of tokens) {
    const remaining = remainingByUser.get(user_id) ?? 0;
    if (remaining === 0) continue;
    messages.push({
      to: token,
      title: '🌱 Your garden needs water',
      body:
        remaining === 1
          ? 'You still have 1 habit left today.'
          : `You still have ${remaining} habits left today.`,
    });
  }

  await sendExpoPush(messages);

  return new Response(
    JSON.stringify({ date, timezone: TIMEZONE, nudged: messages.length }),
    { headers: { 'Content-Type': 'application/json' } },
  );
});
