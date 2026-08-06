-- Run this in Supabase → SQL Editor → New query → Run

create table team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  status text not null default 'Available' check (status in ('Available','Busy','Away')),
  updated_at timestamptz not null default now()
);

-- Turn on Row Level Security (required by Supabase for every table)
alter table team_members enable row level security;

-- Demo/internship policies: allow anyone with the public anon key
-- to read, add, update, and remove rows. This is fine for a demo
-- project with no real personal data. For a production app you'd
-- restrict these to signed-in users instead.
create policy "Public can read team_members"
  on team_members for select
  using (true);

create policy "Public can insert team_members"
  on team_members for insert
  with check (true);

create policy "Public can update team_members"
  on team_members for update
  using (true);

create policy "Public can delete team_members"
  on team_members for delete
  using (true);

-- Enable realtime so the dashboard gets instant push updates
alter publication supabase_realtime add table team_members;

-- A few starter rows so the board isn't empty on first load
insert into team_members (name, status) values
  ('Alex Rivera', 'Available'),
  ('Priya Nair', 'Busy'),
  ('Sam Okafor', 'Away');
