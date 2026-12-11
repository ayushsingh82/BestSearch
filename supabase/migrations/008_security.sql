-- Security hardening. Run after 007.

-- 1. Scans belong to their owner only. Rows with no owner become invisible to the public key.
drop policy if exists "Users can read own scans" on public.scans;
drop policy if exists "Users can insert own scans" on public.scans;
drop policy if exists "Users can delete own scans" on public.scans;
drop policy if exists "Users can read own scan_results" on public.scan_results;
drop policy if exists "Users can insert own scan_results" on public.scan_results;
drop policy if exists "Users can delete own scan_results" on public.scan_results;

create policy "Users can read own scans" on public.scans for select using (auth.uid() = user_id);
create policy "Users can insert own scans" on public.scans for insert with check (auth.uid() = user_id);
-- Needed to save volatility after a scan (there was no update policy before).
create policy "Users can update own scans" on public.scans for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete own scans" on public.scans for delete using (auth.uid() = user_id);

create policy "Users can read own scan_results" on public.scan_results for select
  using (exists (select 1 from public.scans s where s.id = scan_id and s.user_id = auth.uid()));
create policy "Users can insert own scan_results" on public.scan_results for insert
  with check (exists (select 1 from public.scans s where s.id = scan_id and s.user_id = auth.uid()));
create policy "Users can delete own scan_results" on public.scan_results for delete
  using (exists (select 1 from public.scans s where s.id = scan_id and s.user_id = auth.uid()));

-- 2. Usage log. Users can read their rows but not add or delete them,
--    so deleting a scan no longer gives quota back.
create table if not exists public.usage_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('scan','tool')),
  created_at timestamptz not null default now()
);
alter table public.usage_events enable row level security;
create policy "Users can read own usage" on public.usage_events for select using (auth.uid() = user_id);
create index if not exists usage_events_user_idx on public.usage_events (user_id, kind, created_at desc);

-- 3. Check the limits and record one use, in a single locked step.
--    Limits live here, so a caller cannot choose their own.
create or replace function public.consume_usage(p_kind text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  paid boolean;
  month_limit int;
  used_month int;
  used_minute int;
  new_id uuid;
begin
  if uid is null then
    return jsonb_build_object('allowed', false, 'reason', 'auth');
  end if;

  perform pg_advisory_xact_lock(hashtext(uid::text));

  select exists (
    select 1 from subscriptions
    where user_id = uid and plan <> 'free' and status in ('active','trialing')
  ) into paid;

  select count(*) into used_minute from usage_events
    where user_id = uid and kind = p_kind and created_at > now() - interval '1 minute';
  if used_minute >= (case p_kind when 'scan' then 5 else 10 end) then
    return jsonb_build_object('allowed', false, 'reason', 'rate');
  end if;

  -- Monthly caps. Paid scans are unlimited; paid tools have a high safety cap.
  month_limit := case
    when p_kind = 'scan' then (case when paid then null else 3 end)
    else (case when paid then 2000 else 20 end)
  end;

  select count(*) into used_month from usage_events
    where user_id = uid and kind = p_kind
      and created_at >= date_trunc('month', now() at time zone 'utc') at time zone 'utc';
  if month_limit is not null and used_month >= month_limit then
    return jsonb_build_object('allowed', false, 'reason', 'quota', 'limit', month_limit);
  end if;

  insert into usage_events (user_id, kind) values (uid, p_kind) returning id into new_id;
  return jsonb_build_object('allowed', true, 'id', new_id);
end;
$$;

revoke all on function public.consume_usage(text) from public, anon;
grant execute on function public.consume_usage(text) to authenticated;
