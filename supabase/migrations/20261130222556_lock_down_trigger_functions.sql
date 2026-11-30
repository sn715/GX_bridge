-- Trigger functions are only meant to run from their triggers, never as API calls.
-- Postgres lets everyone execute new functions by default, and the API exposes functions
-- in `public` at /rest/v1/rpc/<name>, so remove that access. Triggers still fire normally.
-- (Flagged by `supabase db advisors`: handle_new_user is SECURITY DEFINER.)

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;
