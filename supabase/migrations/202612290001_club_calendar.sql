create table if not exists public.club_calendar_completions (
  id bigint generated always as identity primary key,
  challenge_date date not null,
  participant_name text not null check (char_length(participant_name) between 1 and 40),
  created_at timestamptz not null default now(),
  unique (challenge_date, participant_name)
);

alter table public.club_calendar_completions enable row level security;

-- The browser never accesses this table directly. The Edge Function reads and
-- writes it with the server-side service role after checking the club password.
revoke all on public.club_calendar_completions from anon, authenticated;
grant select, insert, update, delete on public.club_calendar_completions to service_role;
grant usage, select on sequence public.club_calendar_completions_id_seq to service_role;
