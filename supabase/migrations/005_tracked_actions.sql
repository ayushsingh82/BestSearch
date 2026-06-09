-- Tracked actions: user marks a recommendation as done, we track before/after rank.

create table if not exists public.tracked_actions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  target_brand text not null,
  engine text not null,
  action_text text not null,
  marked_done boolean not null default false,
  done_at timestamptz,
  rank_before integer,
  rank_after integer,
  created_at timestamptz not null default now()
);

alter table public.tracked_actions enable row level security;

create policy "Users manage own actions"
  on public.tracked_actions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index if not exists tracked_actions_user_brand on public.tracked_actions (user_id, target_brand);
