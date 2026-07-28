-- Web + LLM analytics: one tracking snippet (public/track.js) per site, pinging
-- /api/collect on every pageview. site_events holds both human and bot hits;
-- is_bot/bot_category split them into the Web Analytics vs LLM Analytics dashboards.

create table public.sites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'My Website',
  website_id text not null unique,
  domain text,
  created_at timestamptz not null default now()
);

create table public.site_events (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites(id) on delete cascade,
  session_id text not null,
  path text not null default '/',
  referrer text,
  country text,
  device text,
  is_bot boolean not null default false,
  bot_name text,
  bot_category text, -- 'training' | 'search_indexing' | 'user_action' | null for humans
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  created_at timestamptz not null default now()
);

alter table public.sites enable row level security;
alter table public.site_events enable row level security;

create policy "Users manage own sites"
  on public.sites for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users read own site_events"
  on public.site_events for select
  using (
    exists (
      select 1 from public.sites s
      where s.id = site_id and s.user_id = auth.uid()
    )
  );

-- No insert policy for authenticated/anon roles: /api/collect writes with the
-- service-role client (lib/supabase/admin.ts), bypassing RLS by design since
-- the tracking snippet runs on the visitor's browser, not the site owner's.

create index if not exists site_events_site_created_idx on public.site_events (site_id, created_at desc);
create index if not exists site_events_site_bot_idx on public.site_events (site_id, is_bot, created_at desc);
create unique index if not exists sites_user_idx on public.sites (user_id);
