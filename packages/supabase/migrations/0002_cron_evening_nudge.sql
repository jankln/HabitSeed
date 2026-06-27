-- Schedule the evening "you still have X habits left" nudge.
--
-- Uses pg_cron to fire on a schedule and pg_net to POST to the deployed
-- `evening-nudge` Edge Function. The function URL and service-role key are read
-- from Supabase Vault so no secrets live in this migration.
--
-- One-time setup (run once, e.g. in the SQL editor, with your real values):
--   select vault.create_secret('https://<project-ref>.supabase.co', 'project_url');
--   select vault.create_secret('<service-role-key>',                 'service_role_key');
--
-- The cron expression below is UTC. 19:00 UTC ≈ early evening in Europe; adjust
-- to taste and keep it in sync with the function's NUDGE_TIMEZONE secret.

create extension if not exists pg_cron with schema extensions;
create extension if not exists pg_net  with schema extensions;

-- Replace any prior definition so this migration is idempotent on re-run.
select cron.unschedule('evening-nudge')
where exists (select 1 from cron.job where jobname = 'evening-nudge');

select cron.schedule(
  'evening-nudge',
  '0 19 * * *',
  $$
  select net.http_post(
    url     := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url')
               || '/functions/v1/evening-nudge',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' ||
        (select decrypted_secret from vault.decrypted_secrets where name = 'service_role_key')
    ),
    body    := '{}'::jsonb
  );
  $$
);
