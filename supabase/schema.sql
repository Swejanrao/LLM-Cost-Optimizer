create table intake_calls (id bigint generated always as identity, ip text not null, cents int not null, at timestamptz not null default now());
alter table intake_calls enable row level security;

create or replace function reserve_intake(p_ip text, p_cents int) returns boolean language plpgsql as $$
begin
  perform pg_advisory_xact_lock(1); -- stops parallel requests slipping past the cap
  if (select count(*) from intake_calls where ip = p_ip and at > now() - interval '1 hour') >= 5 then return false; end if;
  if (select coalesce(sum(cents),0) from intake_calls where at >= date_trunc('day', now())) + p_cents > 400 then return false; end if;
  insert into intake_calls(ip, cents) values (p_ip, p_cents);
  return true;
end $$;
revoke execute on function reserve_intake from public, anon, authenticated;
