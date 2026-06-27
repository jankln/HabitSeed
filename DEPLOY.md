# Deploying & verifying HabitSeed

End-to-end setup for the three moving parts: **Supabase** (backend), **Vercel**
(web), **EAS / Play Store** (Android). Section 1 is also the live backend
round-trip that the scaffold has never exercised — do it first.

---

## 1. Supabase backend + live round-trip

The apps build and typecheck green, but the auth/DB path has only been validated
against the hand-written types, never a real project. This section both
provisions the backend and verifies it.

### 1a. Create the project & apply schema

1. Create a project at <https://supabase.com/dashboard>. Note the **Project URL**
   and **anon/publishable key** (Settings → API).
2. Link and push the schema (the `packages/supabase` dir _is_ the CLI project root):

   ```bash
   cd packages/supabase
   supabase link --project-ref <your-ref>
   supabase db push          # applies migrations/0001_init.sql + 0002_cron_*.sql
   ```

   Or, for a throwaway local stack: `supabase start && supabase db reset`.

3. (Optional) Regenerate DB types and reconcile with the hand-written ones:

   ```bash
   pnpm --filter @habitseed/supabase gen:types
   ```

   Diff the result against `src/database.types.ts`; if it changed, mirror the
   change into `packages/core/src/types.ts`.

### 1b. Verify the round-trip (web)

```bash
cp apps/web/.env.example apps/web/.env.local   # fill in URL + anon key
pnpm --filter @habitseed/web dev
```

Then in the browser, confirm the **full critical path**:

- [ ] Sign up → a `profiles` row auto-appears (sign-up trigger).
- [ ] Create a habit ("plant a seed") → row in `habits`.
- [ ] Check it off → row in `habit_logs`; uncheck → row removed.
- [ ] Streak/plant stage and the garden progress ring update.
- [ ] Reload → state persists (RLS lets you read only your own rows).
- [ ] Open a second browser/user → you cannot see the first user's habits.

### 1c. Verify the round-trip (mobile)

```bash
cp apps/mobile/.env.example apps/mobile/.env.local   # EXPO_PUBLIC_SUPABASE_*
pnpm --filter @habitseed/mobile start
```

- [ ] Sign in with the same account → the habits created on web appear.
- [ ] Add / check off / long-press-archive a habit → reflects on web after refresh.
- [ ] Enable a reminder → a local notification is scheduled (on a real device).

### 1c-bis. Enable Google sign-in (optional)

Both apps have a "Continue with Google" button. To make it work:

1. In Google Cloud Console create an **OAuth 2.0 Client ID** (type *Web*). Add
   `https://<project-ref>.supabase.co/auth/v1/callback` as an authorised redirect URI.
2. In Supabase → Authentication → Providers → **Google**: paste the Client ID +
   secret and enable it.
3. In Supabase → Authentication → URL Configuration → **Redirect URLs**, allow:
   - `http://localhost:3000/auth/callback` and your Vercel URL `…/auth/callback` (web)
   - `habitseed://auth/callback` (mobile deep link)

Web uses the PKCE code flow via `/auth/callback`; mobile opens the system
browser and exchanges the code in `lib/auth.ts`. Profiles created via Google get
their name/avatar from OAuth metadata (migration `0003`).

### 1d. Server-side evening nudge (optional, second iteration)

See `packages/supabase/functions/README.md`. In short: deploy the function,
create the two Vault secrets, and the pg_cron job from migration `0002` fires it.

---

## 2. Web → Vercel

`apps/web/vercel.json` configures a monorepo-aware build (installs at the repo
root, builds via Turborepo, and `turbo-ignore` skips deploys when the web app is
unaffected).

1. Import the repo at <https://vercel.com/new>. Set **Root Directory** to
   `apps/web` (Vercel reads `vercel.json` from there).
2. Add Environment Variables (Production + Preview):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Deploy. Add the deployment's URL to Supabase → Authentication → URL
   Configuration (Site URL + redirect allow-list) so email auth links resolve.

---

## 3. Mobile → EAS / Play Store

`apps/mobile/eas.json` defines `development`, `preview`, and `production` build
profiles plus a Play Store `submit` config.

1. Install the CLI and initialise (writes `extra.eas.projectId` into `app.json`,
   which the push-token registration also needs):

   ```bash
   npm i -g eas-cli
   cd apps/mobile
   eas login
   eas init
   ```

2. Provide Supabase creds to builds as EAS environment variables:

   ```bash
   eas env:create --name EXPO_PUBLIC_SUPABASE_URL --value https://<ref>.supabase.co
   eas env:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value <anon-key>
   ```

3. Build:

   ```bash
   eas build --profile preview --platform android      # internal APK to test
   eas build --profile production --platform android    # Play Store .aab
   ```

4. Submit (requires a Google Play service-account JSON at
   `apps/mobile/play-service-account.json`, git-ignored):

   ```bash
   eas submit --profile production --platform android
   ```

---

## CI

`.github/workflows/ci.yml` runs `pnpm typecheck` + `pnpm test` on every push and
PR to `main`. Deploys are handled by Vercel's Git integration (web) and run
manually via `eas build` (mobile).
