-- LAAIFF submission + jury review schema
-- Run this in the Supabase project's SQL editor (Dashboard → SQL Editor → New query).
-- Safe to re-run: uses "if not exists" / "or replace" where possible.

-- ────────────────────────────────────────────────────────────────
-- 1. SUBMISSIONS — one row per (film, category) entry.
--    Public/anonymous users can INSERT (the submission form itself has
--    no login) but cannot read back other people's entries.
-- ────────────────────────────────────────────────────────────────
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  category_group text not null,
  subcategory text not null,
  film_title text not null,
  film_link text not null,
  director_name text not null,
  email text not null,
  instagram text,
  thought text,
  country text,
  production_company text,
  permission boolean not null default false,
  -- Phase 2 fields (unused during the free Phase 1, ready for when
  -- Stripe charging goes live in Month 5+):
  payment_status text not null default 'not_required'
    check (payment_status in ('not_required', 'pending', 'paid', 'failed')),
  payment_amount_cents integer not null default 0,
  stripe_payment_intent_id text
);

alter table public.submissions enable row level security;

drop policy if exists "public can submit" on public.submissions;
create policy "public can submit"
  on public.submissions for insert
  to anon
  with check (true);

-- Only signed-in jurors (see table below) can read submissions.
drop policy if exists "jurors can view submissions" on public.submissions;
create policy "jurors can view submissions"
  on public.submissions for select
  to authenticated
  using (exists (select 1 from public.jurors j where j.id = auth.uid()));

-- ────────────────────────────────────────────────────────────────
-- 2. JUROR INVITES — the admin-managed allowlist. Add a row here for
--    each juror BEFORE they ever log in. Nobody can self-invite.
-- ────────────────────────────────────────────────────────────────
create table if not exists public.juror_invites (
  email text primary key,
  is_admin boolean not null default false,
  invited_at timestamptz not null default now()
);

alter table public.juror_invites enable row level security;
-- No public policies at all — only editable via the Supabase dashboard
-- table editor or the service-role key. That's intentional: this is
-- the guest list, and only an admin with dashboard access controls it.

-- ────────────────────────────────────────────────────────────────
-- 3. JURORS — populated automatically the first time an invited email
--    signs in (see trigger below). This is what actually grants access.
-- ────────────────────────────────────────────────────────────────
create table if not exists public.jurors (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.jurors enable row level security;

drop policy if exists "jurors can view own row" on public.jurors;
create policy "jurors can view own row"
  on public.jurors for select
  to authenticated
  using (id = auth.uid());

-- Admins (is_admin = true) can see the full jury roster, useful for an
-- admin screen listing who's on the jury.
drop policy if exists "admins can view all jurors" on public.jurors;
create policy "admins can view all jurors"
  on public.jurors for select
  to authenticated
  using (exists (select 1 from public.jurors me where me.id = auth.uid() and me.is_admin));

-- Auto-provision: when someone new signs in via magic link, if their
-- email is on the juror_invites allowlist, create their jurors row.
-- Anyone NOT on the allowlist simply never gets a jurors row, so the
-- RLS policies above quietly deny them access to submissions.
create or replace function public.handle_new_user_juror_check()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.jurors (id, email, is_admin)
  select new.id, new.email, ji.is_admin
  from public.juror_invites ji
  where ji.email = new.email
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_juror_check on auth.users;
create trigger on_auth_user_created_juror_check
  after insert on auth.users
  for each row execute procedure public.handle_new_user_juror_check();

-- ────────────────────────────────────────────────────────────────
-- 4. JURY SCORES — one row per (submission, juror). A juror can score
--    the same submission only once (upsert to change their score).
-- ────────────────────────────────────────────────────────────────
create table if not exists public.jury_scores (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions (id) on delete cascade,
  juror_id uuid not null references public.jurors (id) on delete cascade,
  score integer not null check (score between 1 and 10),
  comments text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (submission_id, juror_id)
);

alter table public.jury_scores enable row level security;

drop policy if exists "jurors manage own scores" on public.jury_scores;
create policy "jurors manage own scores"
  on public.jury_scores for all
  to authenticated
  using (juror_id = auth.uid())
  with check (juror_id = auth.uid());

-- Admins can read every score, for aggregating shortlists/winners.
drop policy if exists "admins can view all scores" on public.jury_scores;
create policy "admins can view all scores"
  on public.jury_scores for select
  to authenticated
  using (exists (select 1 from public.jurors me where me.id = auth.uid() and me.is_admin));

-- ────────────────────────────────────────────────────────────────
-- 5. Helper view: average score + count per submission.
--    security_invoker means this view respects the RLS of the caller —
--    an admin querying it sees every juror's scores aggregated; a
--    regular juror querying it only sees rows built from scores they
--    themselves are allowed to read (their own), which is intentional,
--    not a leak.
-- ────────────────────────────────────────────────────────────────
create or replace view public.submission_scores_summary
  with (security_invoker = true) as
select
  s.id as submission_id,
  s.film_title,
  s.category_group,
  s.subcategory,
  count(js.id) as num_scores,
  round(avg(js.score)::numeric, 2) as avg_score
from public.submissions s
left join public.jury_scores js on js.submission_id = s.id
group by s.id, s.film_title, s.category_group, s.subcategory;
