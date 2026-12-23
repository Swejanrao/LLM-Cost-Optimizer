create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  report_id uuid references reports(id),
  email text not null, company text, role text, spend_band text,
  created_at timestamptz not null default now()
);
alter table leads add column if not exists wants_call boolean not null default false;
alter table leads enable row level security;
