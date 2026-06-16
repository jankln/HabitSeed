'use client';

import { useRef, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { habitPalette } from '@habitseed/design';
import { createHabit, type CreateHabitState } from '@/app/dashboard/actions';

function PlantButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex-1 rounded-xl bg-seed-700 px-4 py-2.5 font-semibold text-white transition hover:bg-seed-800 disabled:opacity-60"
    >
      {pending ? 'Planting…' : 'Plant it'}
    </button>
  );
}

const WEEKDAYS = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 0, label: 'Sun' },
];

const SEED_EMOJIS = ['🌱', '💧', '📚', '🏃', '🧘', '🍎', '😴', '✍️', '🎸', '🧹'];

const initial: CreateHabitState = {};

export function AddHabitForm() {
  const [open, setOpen] = useState(false);
  const [frequency, setFrequency] = useState<'daily' | 'weekdays' | 'weekly'>('daily');
  const [emoji, setEmoji] = useState('🌱');
  const [color, setColor] = useState<string>(habitPalette[0]);
  const formRef = useRef<HTMLFormElement>(null);

  const [state, formAction] = useFormState(
    async (prev: CreateHabitState, fd: FormData) => {
      const result = await createHabit(prev, fd);
      if (!result.error) {
        formRef.current?.reset();
        setFrequency('daily');
        setEmoji('🌱');
        setOpen(false);
      }
      return result;
    },
    initial,
  );

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-seed-300 bg-white/40 px-4 py-5 font-medium text-seed-700 transition hover:border-seed-500 hover:bg-white/70 dark:bg-bark-900/30"
      >
        <span className="text-xl">🌱</span> Plant a new seed
      </button>
    );
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      className="space-y-4 rounded-2xl border border-seed-200/70 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-seed-900/50 dark:bg-bark-900/40"
    >
      <input type="hidden" name="emoji" value={emoji} />
      <input type="hidden" name="color" value={color} />

      <div className="flex items-center gap-3">
        <select
          value={emoji}
          onChange={(e) => setEmoji(e.target.value)}
          aria-label="Emoji"
          className="rounded-xl border border-seed-200 bg-white px-2 py-2.5 text-xl dark:border-bark-700 dark:bg-bark-900/60"
        >
          {SEED_EMOJIS.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </select>
        <input
          name="name"
          required
          maxLength={60}
          placeholder="e.g. Drink water"
          className="flex-1 rounded-xl border border-seed-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-seed-500 focus:ring-2 focus:ring-seed-300 dark:border-bark-700 dark:bg-bark-900/60 dark:text-seed-50"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {habitPalette.map((c) => (
          <button
            type="button"
            key={c}
            onClick={() => setColor(c)}
            aria-label={`Color ${c}`}
            style={{ backgroundColor: c }}
            className={`h-7 w-7 rounded-full transition ${color === c ? 'ring-2 ring-offset-2 ring-bark-400 dark:ring-offset-bark-900' : ''}`}
          />
        ))}
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-bark-700 dark:text-seed-200">Repeat</legend>
        <div className="flex gap-2">
          {(['daily', 'weekdays', 'weekly'] as const).map((f) => (
            <label
              key={f}
              className={`flex-1 cursor-pointer rounded-xl border px-3 py-2 text-center text-sm capitalize transition ${
                frequency === f
                  ? 'border-seed-500 bg-seed-50 font-medium text-seed-800 dark:bg-bark-800'
                  : 'border-seed-200 text-bark-400 dark:border-bark-700'
              }`}
            >
              <input
                type="radio"
                name="frequency"
                value={f}
                checked={frequency === f}
                onChange={() => setFrequency(f)}
                className="sr-only"
              />
              {f}
            </label>
          ))}
        </div>
      </fieldset>

      {frequency === 'weekdays' && (
        <div className="flex flex-wrap gap-1.5">
          {WEEKDAYS.map((d) => (
            <label
              key={d.value}
              className="cursor-pointer rounded-lg border border-seed-200 px-2.5 py-1.5 text-xs has-[:checked]:border-seed-500 has-[:checked]:bg-seed-100 dark:border-bark-700 dark:has-[:checked]:bg-bark-800"
            >
              <input type="checkbox" name="weekdays" value={d.value} className="sr-only" />
              {d.label}
            </label>
          ))}
        </div>
      )}

      {frequency === 'weekly' && (
        <label className="block text-sm text-bark-700 dark:text-seed-200">
          Times per week
          <input
            type="number"
            name="target_per_week"
            min={1}
            max={7}
            defaultValue={3}
            className="ml-2 w-16 rounded-lg border border-seed-200 px-2 py-1 dark:border-bark-700 dark:bg-bark-900/60"
          />
        </label>
      )}

      <label className="flex items-center gap-2 text-sm text-bark-700 dark:text-seed-200">
        <input type="checkbox" name="reminder_enabled" className="accent-seed-600" />
        Remind me at
        <input
          type="time"
          name="reminder_time"
          defaultValue="09:00"
          className="rounded-lg border border-seed-200 px-2 py-1 dark:border-bark-700 dark:bg-bark-900/60"
        />
      </label>

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}

      <div className="flex gap-2">
        <PlantButton />
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-xl border border-seed-200 px-4 py-2.5 text-bark-400 transition hover:bg-seed-50 dark:border-bark-700"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
