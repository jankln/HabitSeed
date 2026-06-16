'use client';

import { useState, useTransition } from 'react';
import { addDays, dayOfWeek, isDueOn, plantStage, type Habit, type ISODate } from '@habitseed/core';
import { archiveHabit, toggleHabit } from '@/app/dashboard/actions';

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function lastSevenDays(today: ISODate): ISODate[] {
  return Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
}

export function HabitCard({
  habit,
  completedDates,
  completedToday,
  streak,
  today,
}: {
  habit: Habit;
  completedDates: ISODate[];
  completedToday: boolean;
  streak: number;
  today: ISODate;
}) {
  const [optimisticDone, setOptimisticDone] = useState(completedToday);
  const [pending, startTransition] = useTransition();
  const completedSet = new Set(completedDates);

  // Reflect the optimistic toggle in the displayed streak.
  const shownStreak = optimisticDone === completedToday ? streak : Math.max(0, streak + (optimisticDone ? 1 : -1));
  const stage = plantStage(shownStreak).stage;

  function onToggle() {
    setOptimisticDone((v) => !v);
    startTransition(async () => {
      await toggleHabit(habit.id);
    });
  }

  return (
    <div
      className="group relative flex flex-col gap-4 rounded-2xl border bg-white/80 p-5 shadow-sm backdrop-blur transition hover:shadow-md dark:bg-bark-900/40"
      style={{ borderColor: `${habit.color}33` }}
    >
      <div className="flex items-start gap-3">
        <span key={stage.name} className="animate-grow text-3xl leading-none">
          {stage.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold text-bark-900 dark:text-seed-50">{habit.name}</h3>
          <p className="mt-0.5 text-xs text-bark-400">
            {shownStreak > 0 ? `🔥 ${shownStreak}-day streak · ${stage.label}` : stage.label}
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          disabled={pending}
          aria-pressed={optimisticDone}
          aria-label={optimisticDone ? 'Mark not done' : 'Mark done'}
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition disabled:opacity-60 ${
            optimisticDone
              ? 'border-seed-600 bg-seed-600 text-white'
              : 'border-seed-300 text-transparent hover:border-seed-500'
          }`}
        >
          <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={3}>
            <path d="M4 10l4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <WeekStrip habit={habit} completedSet={completedSet} today={today} optimisticDone={optimisticDone} />

      <button
        type="button"
        onClick={() => {
          if (confirm(`Archive "${habit.name}"?`)) archiveHabit(habit.id);
        }}
        className="absolute right-3 top-3 hidden text-xs text-bark-400 transition hover:text-red-500 group-hover:block"
        aria-label="Archive habit"
      >
        ✕
      </button>
    </div>
  );
}

function WeekStrip({
  habit,
  completedSet,
  today,
  optimisticDone,
}: {
  habit: Habit;
  completedSet: Set<ISODate>;
  today: ISODate;
  optimisticDone: boolean;
}) {
  const days = lastSevenDays(today);
  return (
    <div className="flex justify-between">
      {days.map((d) => {
        const isToday = d === today;
        const done = isToday ? optimisticDone : completedSet.has(d);
        const due = isDueOn(habit, d);
        return (
          <div key={d} className="flex flex-col items-center gap-1">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-medium transition ${
                done
                  ? 'bg-seed-500 text-white'
                  : due
                    ? 'bg-seed-100 text-bark-400 dark:bg-bark-800'
                    : 'bg-transparent text-bark-400/40'
              } ${isToday ? 'ring-2 ring-seed-400 ring-offset-1 dark:ring-offset-bark-900' : ''}`}
            >
              {done ? '✓' : ''}
            </span>
            <span className="text-[10px] text-bark-400">{WEEKDAY_LABELS[dayOfWeek(d)]}</span>
          </div>
        );
      })}
    </div>
  );
}
