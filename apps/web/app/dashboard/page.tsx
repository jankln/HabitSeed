import { redirect } from 'next/navigation';
import { getDashboard } from '@/lib/queries';
import { GardenSummary } from '@/components/GardenSummary';
import { HabitCard } from '@/components/HabitCard';
import { AddHabitForm } from '@/components/AddHabitForm';
import { SignOutButton } from '@/components/SignOutButton';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const data = await getDashboard();
  if (!data) redirect('/login');

  const { views, today, userEmail } = data;

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🌱</span>
          <span className="text-lg font-bold tracking-tight text-seed-900 dark:text-seed-100">
            HabitSeed
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden text-sm text-bark-400 sm:inline">{userEmail}</span>
          <SignOutButton />
        </div>
      </header>

      <GardenSummary views={views} today={today} />

      <div className="mt-6 space-y-3">
        {views.map((v) => (
          <HabitCard
            key={v.habit.id}
            habit={v.habit}
            completedDates={v.completedDates}
            completedToday={v.completedToday}
            streak={v.streak}
            today={today}
          />
        ))}
        <AddHabitForm />
      </div>

      <footer className="mt-10 text-center text-xs text-bark-400">
        Small seeds, big forests. 🌳
      </footer>
    </main>
  );
}
