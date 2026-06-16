# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Current state

The monorepo is **scaffolded and validated end-to-end** (`packages/core` 36 tests passing, web
`next build` green + smoke-tested, mobile `tsc` + `expo export` for Android green). What still
requires the user's own Supabase project to exercise: the live auth/DB round-trip on both apps.

`pnpm` is not installed globally in some environments — `corepack`/`npm -g` may be blocked. Use
`npx pnpm@9 <cmd>` if `pnpm` is missing on PATH.

## Commands

Run from the repo root unless noted (uses Turborepo + pnpm workspaces):

- `pnpm install` — install all workspaces.
- `pnpm test` — run all package tests (currently `@habitseed/core` vitest).
- `pnpm --filter @habitseed/core test` — core tests only; `... test:watch` to watch.
- `pnpm --filter @habitseed/core exec vitest run src/streak.test.ts` — a single test file.
- `pnpm typecheck` — typecheck every workspace.
- `pnpm --filter @habitseed/web build` / `... dev` — build / dev the Next.js web app (needs
  `apps/web/.env.local`, see `.env.example`).
- `pnpm --filter @habitseed/mobile start` — Expo dev server; `... export` exports the Android bundle.
- `pnpm --filter @habitseed/supabase gen:types` — regenerate DB types from a linked Supabase project.

SQL migration lives at `packages/supabase/migrations/0001_init.sql`; apply it with the Supabase CLI
(`supabase db reset` / `db push`) against your project.

## Product

**HabitSeed** — a habit tracker delivered as a **web app and a native Android app**. Requirements:
account sign-in, user-defined habits, a dashboard to check habits off, push reminders, and playful
visualization of remaining work. Design language: minimalist, modern, green, with a consistent
**"Seed" theme** (a seed that grows into a plant as habits are kept up).

## Target architecture

Monorepo (**pnpm workspaces + Turborepo**) with deliberately separate UIs sharing non-visual logic:

- `apps/web/` — Next.js 15 (App Router) + Tailwind → deploys to Vercel
- `apps/mobile/` — Expo SDK 52 + expo-router + NativeWind → EAS build / Play Store
- `packages/core/` — platform-neutral TypeScript: DB types, streak calculation, plant-growth-stage
  logic, schedule/due-date logic, zod validation. **This is the most test-critical package** (streaks
  and plant stages are the easy-to-break parts) — cover it with vitest.
- `packages/design/` — shared design tokens (green palette, spacing, plant-stage icons), consumed by
  both Tailwind (web) and NativeWind (mobile) so theming stays unified.
- `packages/supabase/` — Supabase client factory, SQL migrations, Edge Functions.

**Backend: Supabase** (Postgres + Auth + Realtime + Row-Level-Security).

Data model (RLS on every table, policy `user_id = auth.uid()`):
- `profiles` (1:1 with `auth.users`, auto-created via sign-up trigger)
- `habits` (name, emoji, color, frequency `daily|weekdays|weekly`, weekdays[], target_per_week,
  reminder_time, reminder_enabled, sort_order, archived_at)
- `habit_logs` (one check-off per habit per day — **UNIQUE (habit_id, date)** makes check-offs
  idempotent)
- `push_tokens` (for server-side evening reminders)

Realtime publication on `habits` + `habit_logs` drives live cross-device dashboard sync.

## Key design decisions (rationale that isn't obvious from code)

- **Separate web/mobile UIs, shared `packages/core`** — chosen over a single React-Native-Web codebase
  to keep each platform's UI polished while sharing only non-visual logic and types.
- **Streaks and plant stages are derived from `habit_logs`**, not stored — compute via `packages/core`,
  not duplicated per app.
- **Reminders, first iteration: local on-device** (`expo-notifications`) scheduled per habit
  reminder_time — works offline, needs no server cron. The server-side "you still have X habits left"
  evening nudge (Supabase Edge Function cron → Expo Push / Web Push VAPID) is a deliberate second
  iteration, not part of the minimal version.
- **Gamification = both**: a growing plant per habit (seed → sprout → seedling → plant → tree, driven by
  streak thresholds) **and** a daily "garden" progress ring on the dashboard.
- Auth first iteration: **email/password** + local mobile reminders; Google OAuth and the server nudge
  come later.

## Build/tooling constraints (learned the hard way — keep these)

- **`.npmrc` sets `node-linker=hoisted`** — required so Metro/Expo can resolve transitive deps
  (`@expo/metro-runtime` etc.). pnpm's default isolated linking breaks the Expo bundler.
- **React is pinned to `18.3.1` repo-wide.** Expo SDK 52 (RN 0.76) is locked to React 18.3.1, and with
  a hoisted single node_modules the web app must match or Next prerender crashes (`useRef of null`).
  Consequence: the web app uses React 18 APIs — **`useFormState`/`useFormStatus` from `react-dom`**, not
  React 19's `useActionState`. Do not reintroduce `useActionState`.
- **`@supabase/supabase-js` is pinned to `2.47.10`** (with `@supabase/ssr` 0.5.2). Newer 2.10x infers
  `never` for queries against the hand-written `Database` type. Bump both together and re-typecheck.
- Workspace packages ship **raw TypeScript** consumed via `transpilePackages` (web) / Metro (mobile).
  Internal relative imports are **extensionless** (matches `moduleResolution: bundler`); do not add
  `.js` extensions — Next/webpack can't resolve them.

## Workflow notes

- DB types are hand-written in `packages/supabase/src/database.types.ts` to match
  `migrations/0001_init.sql`; regenerate with `pnpm --filter @habitseed/supabase gen:types` once a
  Supabase project is linked, then keep the domain types in `packages/core/src/types.ts` in sync.
- The detailed milestone plan (M1–M9) lives at the Ultraplan session / the plan file; M1–M5 (foundation
  through both app skeletons) are implemented. Remaining: server-side evening push nudge, Google OAuth,
  web PWA polish, and EAS/Vercel deploy config.
