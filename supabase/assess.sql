-- Khuluma Assess: access assessment results per child (touch, eye gaze, switch, vision, motor planning, communication profile).
-- Paste into Supabase (project khuluma) › SQL Editor › New query › Run. Safe to run again; changes no existing data.

create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children(id) on delete cascade,
  author uuid default auth.uid() references auth.users(id) on delete set null,
  author_name text,
  domain text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists assessments_child on public.assessments (child_id, created_at desc);
alter table public.assessments enable row level security;

-- allowed kinds of result (re-created so new kinds can be added safely; 'aac' = the full AAC assessment)
alter table public.assessments drop constraint if exists assessments_domain_check;
alter table public.assessments add constraint assessments_domain_check check (domain in ('touch','gaze','switch','vision','motor','profile','aac'));

-- everyone on the child's team can read the results
drop policy if exists "assess read" on public.assessments;
create policy "assess read" on public.assessments for select using (public.is_member(child_id));

-- approved therapists on the child's team can add results (parents add the communication profile too)
drop policy if exists "assess add" on public.assessments;
create policy "assess add" on public.assessments for insert with check (
  public.is_member(child_id) and author = auth.uid() and (
    domain = 'profile' or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'therapist' and p.approved)));

-- authors can delete their own results
drop policy if exists "assess delete" on public.assessments;
create policy "assess delete" on public.assessments for delete using (author = auth.uid());

grant select, insert, delete on public.assessments to authenticated;
