create table if not exists public.biodiversity_cache (
  cache_key text primary key,
  payload jsonb not null,
  expires_at timestamptz not null,
  updated_at timestamptz not null default now()
);

create index if not exists biodiversity_cache_expires_at_idx
  on public.biodiversity_cache (expires_at);

alter table public.biodiversity_cache enable row level security;
revoke all on public.biodiversity_cache from anon, authenticated;
