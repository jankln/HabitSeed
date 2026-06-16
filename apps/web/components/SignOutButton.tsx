import { signOut } from '@/app/dashboard/actions';

export function SignOutButton() {
  return (
    <form action={signOut}>
      <button
        type="submit"
        className="rounded-lg px-3 py-1.5 text-sm text-bark-400 transition hover:bg-seed-100 hover:text-bark-700 dark:hover:bg-bark-800"
      >
        Sign out
      </button>
    </form>
  );
}
