-- Ammatillisen koulutuksen promptikirjasto
-- Schema for Supabase (Postgres). Run this in the SQL Editor of your project
-- (Supabase Dashboard > SQL Editor > "New query" > paste > Run).
--
-- After running this, run seed.sql to populate the initial prompts.

-- =============================================================
-- Tables
-- =============================================================

create table if not exists public.prompts (
  id            text primary key,
  title         text not null,
  description   text not null,
  content       text not null,
  category      text not null,
  risk_class    text not null check (risk_class in ('low', 'medium', 'high')),
  target_groups text[] not null default '{}',
  language      text not null check (language in ('fi', 'en', 'sv')),
  author        text,
  created_at    timestamptz not null default now()
);

create index if not exists prompts_created_at_idx on public.prompts (created_at desc);
create index if not exists prompts_category_idx   on public.prompts (category);

create table if not exists public.ratings (
  id         bigserial primary key,
  prompt_id  text not null references public.prompts(id) on delete cascade,
  rating     smallint not null check (rating between 1 and 5),
  created_at timestamptz not null default now()
);

create index if not exists ratings_prompt_id_idx on public.ratings (prompt_id);

-- =============================================================
-- Row Level Security
-- =============================================================
-- Pilot policy: anyone (even anonymous) can read all prompts and ratings,
-- and anyone can insert new prompts and ratings. No update/delete from the
-- client. Tighten later if abuse appears.

alter table public.prompts enable row level security;
alter table public.ratings enable row level security;

drop policy if exists "prompts_read_all"  on public.prompts;
drop policy if exists "prompts_insert_all" on public.prompts;
drop policy if exists "ratings_read_all"  on public.ratings;
drop policy if exists "ratings_insert_all" on public.ratings;

create policy "prompts_read_all"
  on public.prompts for select
  to anon, authenticated
  using (true);

create policy "prompts_insert_all"
  on public.prompts for insert
  to anon, authenticated
  with check (true);

create policy "ratings_read_all"
  on public.ratings for select
  to anon, authenticated
  using (true);

create policy "ratings_insert_all"
  on public.ratings for insert
  to anon, authenticated
  with check (true);
