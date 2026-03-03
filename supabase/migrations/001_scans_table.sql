-- bestSearch MVP: scans table (Day 1)
-- Run this in Supabase SQL Editor after creating your project.

create table if not exists public.scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  brand text not null,
  category text not null,
  visibility_score numeric,
  share_of_voice numeric,
  avg_rank numeric,
  created_at timestamptz not null default now()
);

-- RLS: users can only read/write their own scans
alter table public.scans enable row level security;

create policy "Users can read own scans"
  on public.scans for select
  using (auth.uid() = user_id);

create policy "Users can insert own scans"
  on public.scans for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own scans"
  on public.scans for delete
  using (auth.uid() = user_id);

-- Optional: index for listing scans by user and date
create index if not exists scans_user_created_idx on public.scans (user_id, created_at desc);
