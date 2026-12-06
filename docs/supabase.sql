create table if not exists public.reports (
  id uuid primary key,
  created_at timestamptz not null default now(),
  mode text not null check (mode in ('video', 'text')),
  reason text not null,
  details text,
  reporter_ref text not null,
  reported_ref text not null
);

create index if not exists reports_created_at_idx
  on public.reports (created_at desc);

alter table public.reports enable row level security;

revoke all on public.reports from anon, authenticated;
