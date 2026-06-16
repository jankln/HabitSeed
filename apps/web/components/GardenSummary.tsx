import { isDueOn, plantStage, type ISODate } from '@habitseed/core';
import type { HabitView } from '@/lib/queries';
import { ProgressRing } from './ProgressRing';

function greeting(date: Date): string {
  const h = date.getHours();
  if (h < 11) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

/** Header garden: greeting, progress ring, and a row of growing plants. */
export function GardenSummary({ views, today }: { views: HabitView[]; today: ISODate }) {
  const due = views.filter((v) => isDueOn(v.habit, today));
  const done = due.filter((v) => v.completedToday).length;
  const total = due.length;
  const remaining = total - done;

  return (
    <section className="flex flex-col items-center gap-5 rounded-2xl border border-seed-200/70 bg-white/70 p-6 shadow-sm backdrop-blur dark:border-seed-900/50 dark:bg-bark-900/40 sm:flex-row sm:justify-between">
      <div className="order-2 text-center sm:order-1 sm:text-left">
        <h2 className="text-xl font-semibold text-seed-900 dark:text-seed-100">
          {greeting(new Date())} 🌿
        </h2>
        <p className="mt-1 text-sm text-bark-400">
          {total === 0
            ? 'Plant your first seed below.'
            : remaining === 0
              ? 'Your whole garden is watered today!'
              : `${remaining} ${remaining === 1 ? 'plant' : 'plants'} still need watering.`}
        </p>

        {views.length > 0 && (
          <div className="mt-4 flex flex-wrap justify-center gap-1.5 sm:justify-start">
            {views.map((v) => {
              const stage = plantStage(v.streak).stage;
              return (
                <span
                  key={v.habit.id}
                  title={`${v.habit.name} · ${stage.label}`}
                  className={`text-2xl transition ${v.completedToday ? '' : 'opacity-35 grayscale'}`}
                >
                  {stage.emoji}
                </span>
              );
            })}
          </div>
        )}
      </div>

      <div className="order-1 sm:order-2">
        <ProgressRing done={done} total={total} />
      </div>
    </section>
  );
}
