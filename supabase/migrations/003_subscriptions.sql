-- Subscriptions for Stripe integration.
-- Run after 002_query_leaderboard_schema.sql.

create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free','starter','pro','enterprise')),
  status text not null default 'inactive',
  stripe_customer_id text,
  stripe_subscription_id text,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.subscriptions enable row level security;

-- Users can read their own subscription.
create policy "Users can read own subscription"
  on public.subscriptions for select
  using (auth.uid() = user_id);

-- Writes happen only from the Stripe webhook via the service-role key,
-- which bypasses RLS, so no insert/update/delete policies are needed.

create index if not exists subscriptions_customer_idx
  on public.subscriptions (stripe_customer_id);
