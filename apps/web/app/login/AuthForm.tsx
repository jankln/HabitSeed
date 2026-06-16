'use client';

import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { signIn, signUp, type AuthState } from './actions';

const initialState: AuthState = {};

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
