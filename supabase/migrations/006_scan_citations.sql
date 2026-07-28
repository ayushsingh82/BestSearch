-- Persist per-response citations so the Sources dashboard can be rebuilt from scan history
-- instead of only being available for the scan currently in memory.

alter table public.scan_results
  add column if not exists citations jsonb not null default '[]';
