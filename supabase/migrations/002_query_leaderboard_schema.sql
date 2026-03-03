-- Replace scans with query-based model + scan_results for full per-engine data.
-- Run after 001_scans_table.sql (drops and recreates scans; creates scan_results).

drop table if exists public.scan_results;
drop table if exists public.scans;

create table public.scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  query text not null,
  created_at timestamptz not null default now(),
  volatility_index numeric,
  stability_label text
);

create table public.scan_results (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid not null references public.scans(id) on delete cascade,
  engine text not null,
  leaderboard jsonb not null default '[]',
  raw_responses jsonb not null default '[]',
  top_score numeric,
  total_entities integer
);

alter table public.scans enable row level security;
alter table public.scan_results enable row level security;

create policy "Users can read own scans"
  on public.scans for select
  using (auth.uid() = user_id or user_id is null);

create policy "Users can insert own scans"
  on public.scans for insert
  with check (auth.uid() = user_id or user_id is null);

create policy "Users can delete own scans"
  on public.scans for delete
  using (auth.uid() = user_id or user_id is null);

create policy "Users can read own scan_results"
  on public.scan_results for select
  using (
    exists (
      select 1 from public.scans s
      where s.id = scan_id
      and (s.user_id = auth.uid() or s.user_id is null)
    )
  );

create policy "Users can insert own scan_results"
  on public.scan_results for insert
  with check (
    exists (
      select 1 from public.scans s
      where s.id = scan_id
      and (s.user_id = auth.uid() or s.user_id is null)
    )
  );

create policy "Users can delete own scan_results"
  on public.scan_results for delete
  using (
    exists (
      select 1 from public.scans s
      where s.id = scan_id
      and (s.user_id = auth.uid() or s.user_id is null)
    )
  );

create index if not exists scans_user_created_idx on public.scans (user_id, created_at desc);
create index if not exists scans_query_idx on public.scans (query);
create index if not exists scan_results_scan_id_idx on public.scan_results (scan_id);
