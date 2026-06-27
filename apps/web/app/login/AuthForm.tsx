'use client';

import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createClient } from '@/lib/supabase/client';
import { signIn, signUp, type AuthState } from './actions';

const initialState: AuthState = {};

function GoogleButton() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signInWithGoogle() {
    setPending(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    // On success the browser is redirected to Google, so we only reach here on error.
    if (error) {
      setError(error.message);
      setPending(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={signInWithGoogle}
        disabled={pending}
        className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-seed-200 bg-white px-4 py-3 text-sm font-medium text-bark-900 shadow-sm transition hover:bg-seed-50 disabled:opacity-60 dark:border-bark-700 dark:bg-bark-900/60 dark:text-seed-50 dark:hover:bg-bark-900"
      >
        <GoogleIcon />
        {pending ? 'Redirecting…' : 'Continue with Google'}
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.02-3.7H.96v2.33A9 9 0 0 0 9 18Z"
      />
      <path
        fill="#FBBC05"
        d="M3.98 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.02-2.33Z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.59C13.47.89 11.43 0 9 0A9 9 0 0 0 .96 4.95l3.02 2.33C4.68 5.16 6.66 3.58 9 3.58Z"
      />
    </svg>
  );
}

function SubmitButton({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-xl bg-seed-700 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-seed-800 disabled:opacity-60"
    >
      {pending ? pendingLabel : label}
    </button>
  );
}

export function AuthForm() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const action = mode === 'signin' ? signIn : signUp;
  const [state, formAction] = useFormState(action, initialState);

  return (
    <div className="rounded-2xl border border-seed-200/70 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-seed-900/60 dark:bg-bark-900/40">
      <div className="mb-5 flex rounded-xl bg-seed-100 p-1 text-sm font-medium dark:bg-bark-900/60">
        <button
          type="button"
          onClick={() => setMode('signin')}
          className={`flex-1 rounded-lg px-3 py-2 transition ${
            mode === 'signin' ? 'bg-white text-seed-900 shadow-sm dark:bg-seed-700 dark:text-white' : 'text-bark-400'
          }`}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => setMode('signup')}
          className={`flex-1 rounded-lg px-3 py-2 transition ${
            mode === 'signup' ? 'bg-white text-seed-900 shadow-sm dark:bg-seed-700 dark:text-white' : 'text-bark-400'
          }`}
        >
          Sign up
        </button>
      </div>

      <GoogleButton />

      <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wide text-bark-400">
        <span className="h-px flex-1 bg-seed-200 dark:bg-bark-700" />
        or
        <span className="h-px flex-1 bg-seed-200 dark:bg-bark-700" />
      </div>

      <form action={formAction} className="space-y-4">
        {mode === 'signup' && (
          <Field label="Name">
            <input
              name="display_name"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              className={inputClass}
            />
          </Field>
        )}

        <Field label="Email">
          <input name="email" type="email" required autoComplete="email" className={inputClass} />
        </Field>

        <Field label="Password">
          <input
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            className={inputClass}
          />
        </Field>

        {state.error && <p className="text-sm text-red-600">{state.error}</p>}
        {state.message && <p className="text-sm text-seed-700">{state.message}</p>}

        <SubmitButton
          label={mode === 'signin' ? 'Sign in' : 'Create account'}
          pendingLabel="One moment…"
        />
      </form>
    </div>
  );
}

const inputClass =
  'w-full rounded-xl border border-seed-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-seed-500 focus:ring-2 focus:ring-seed-300 dark:border-bark-700 dark:bg-bark-900/60 dark:text-seed-50';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-bark-700 dark:text-seed-200">
        {label}
      </span>
      {children}
    </label>
  );
}
