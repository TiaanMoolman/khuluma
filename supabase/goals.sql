-- Khuluma Clinical: communication goals and observations per child.
-- Paste into Supabase (project khuluma) › SQL Editor › New query › Run. Safe to run again; changes no existing data.

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  author uuid default auth.uid() references auth.users(id) on delete set null,
  author_name text,
  title text not null check (char_length(title) between 1 and 200),
  area text,
  words text[] not null default '{}',
  context text,
  criterion text,
  baseline text,
  status text not null default 'active' check (status in ('active','achieved','paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists goals_child on public.goals (child_id, created_at desc);

create table if not exists public.observations (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null references public.goals(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  author uuid default auth.uid() references auth.users(id) on delete set null,
  author_name text,
  author_role text,
  level int not null check (level between 0 and 4),
  place text,
  note text check (char_length(coalesce(note,'')) <= 600),
  observed_on date not null default current_date,
  created_at timestamptz not null default now()
);
create index if not exists observations_goal on public.observations (goal_id, observed_on desc);

alter table public.goals enable row level security;
alter table public.observations enable row level security;

-- the child's team reads goals and observations
drop policy if exists "goals read" on public.goals;
create policy "goals read" on public.goals for select using (public.is_member(child_id));
drop policy if exists "obs read" on public.observations;
create policy "obs read" on public.observations for select using (public.is_member(child_id));

-- approved therapists on the team create and change goals
drop policy if exists "goals add" on public.goals;
create policy "goals add" on public.goals for insert with check (public.is_member(child_id) and author = auth.uid()
  and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'therapist' and p.approved));
drop policy if exists "goals change" on public.goals;
create policy "goals change" on public.goals for update using (public.is_member(child_id)
  and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'therapist' and p.approved));
drop policy if exists "goals delete" on public.goals;
create policy "goals delete" on public.goals for delete using (author = auth.uid());

-- everyone on the team (parents too) adds observations; authors can delete their own
drop policy if exists "obs add" on public.observations;
create policy "obs add" on public.observations for insert with check (public.is_member(child_id) and author = auth.uid()
  and exists (select 1 from public.goals g where g.id = goal_id and g.child_id = observations.child_id));
drop policy if exists "obs delete" on public.observations;
create policy "obs delete" on public.observations for delete using (author = auth.uid());

grant select, insert, update, delete on public.goals to authenticated;
grant select, insert, delete on public.observations to authenticated;
