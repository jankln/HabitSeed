# Supabase Edge Functions

Deno functions, deployed with the Supabase CLI from `packages/supabase`
(this directory is the project root — it's named `supabase`).

## evening-nudge

Server-side evening reminder: counts each user's habits that are **due today but
not checked off** and sends one Expo push per registered Android device.

### Deploy

```bash
cd packages/supabase
supabase functions deploy evening-nudge
```

### Secrets

```bash
# Optional: timezone whose local day defines "today" (default UTC).
supabase secrets set NUDGE_TIMEZONE=Europe/Berlin
```

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are injected automatically.

### Scheduling

`migrations/0002_cron_evening_nudge.sql` registers a pg_cron job that POSTs to
this function. It reads the project URL and service-role key from Supabase
Vault, so create those secrets once:

```sql
select vault.create_secret('https://<project-ref>.supabase.co', 'project_url');
select vault.create_secret('<service-role-key>',                 'service_role_key');
```

### Test locally

```bash
supabase functions serve evening-nudge
curl -X POST http://localhost:54321/functions/v1/evening-nudge
```

### Not yet implemented

Web Push (VAPID) for `platform = 'web'` tokens — a deliberate later iteration.
The send loop has a marked spot where it slots in.
