-- CineClub Supabase Schema (Open-Source Postgres Free Tier)
-- Run this in your Supabase SQL Editor

create table if not exists public.invited_emails (
  email text primary key,
  invited_by text,
  created_at timestamptz not null default now()
);

create table if not exists public.movie_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  genre text not null,
  host_name text not null,
  host_email text not null,
  is_community boolean not null default true,
  description text default '',
  poster_url text not null,
  schedules jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  movie_id text not null,
  showtime_label text not null,
  seat_id text not null,
  user_email text not null,
  user_name text not null,
  booking_ref text not null,
  booked_at timestamptz not null default now(),
  constraint unique_seat_per_showtime unique (movie_id, showtime_label, seat_id)
);

-- Enable Row Level Security with open-prototype policies (tighten with Supabase Auth for production)
alter table public.invited_emails enable row level security;
alter table public.movie_events enable row level security;
alter table public.reservations enable row level security;

create policy "Allow read invited_emails" on public.invited_emails for select using (true);
create policy "Allow read movie_events" on public.movie_events for select using (true);
create policy "Allow insert movie_events" on public.movie_events for insert with check (true);
create policy "Allow read reservations" on public.reservations for select using (true);
create policy "Allow insert reservations" on public.reservations for insert with check (true);

-- Seed initial invited emails
insert into public.invited_emails (email, invited_by)
values
  ('alex@cineclub.app', 'system'),
  ('maya@cineclub.app', 'system'),
  ('sam@cineclub.app', 'system')
on conflict (email) do nothing;

grant usage on schema public to anon, authenticated;
grant all on table public.invited_emails to anon, authenticated;
grant all on table public.movie_events to anon, authenticated;
grant all on table public.reservations to anon, authenticated;
