create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  data jsonb not null,
  annual_savings numeric not null,
  created_at timestamptz not null default now()
);
alter table reports enable row level security;
