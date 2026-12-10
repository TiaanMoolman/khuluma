-- Khuluma Connect: schools, practices and other organisations.
-- An organisation admin lists the organisation's children and staff and assigns staff to children.
-- Admins do NOT see boards automatically; staff only get a board when assigned (as teacher or therapist).
-- Khuluma's own admin switches coverage on by hand (the school is invoiced outside the app).
-- Paste into Supabase (project khuluma) › SQL Editor › New query › Run. Safe to run again; changes no existing data.

-- 1. teachers on a child's team (like a parent: talk, model, observe, add classroom words)
alter table public.child_members drop constraint if exists child_members_role_check;
alter table public.child_members add constraint child_members_role_check check (role in ('lead','therapist','parent','teacher'));

-- 2. tables
create table if not exists public.organisations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  kind text not null default 'school' check (kind in ('school','practice','ngo','sponsor','other')),
  covered_until date,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now());
create table if not exists public.org_members (
  org_id uuid not null references public.organisations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'staff' check (role in ('admin','staff')),
  title text,
  added_at timestamptz not null default now(),
  primary key (org_id, user_id));
create table if not exists public.org_children (
  org_id uuid not null references public.organisations(id) on delete cascade,
  child_id uuid not null references public.children(id) on delete cascade,
  classroom text,
  added_by uuid default auth.uid() references auth.users(id) on delete set null,
  added_at timestamptz not null default now(),
  primary key (org_id, child_id));
create table if not exists public.org_codes (
  code text primary key,
  org_id uuid not null references public.organisations(id) on delete cascade,
  role text not null default 'staff' check (role in ('admin','staff')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '14 days');

alter table public.organisations enable row level security;
alter table public.org_members enable row level security;
alter table public.org_children enable row level security;
alter table public.org_codes enable row level security;

create or replace function public.is_org_member(oid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.org_members where org_id = oid and user_id = auth.uid()) $$;
create or replace function public.is_org_admin(oid uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.org_members where org_id = oid and user_id = auth.uid() and role = 'admin') $$;

drop policy if exists "org read" on public.organisations;
create policy "org read" on public.organisations for select using (public.is_org_member(id) or public.is_admin());
drop policy if exists "org members read" on public.org_members;
create policy "org members read" on public.org_members for select using (public.is_org_member(org_id) or public.is_admin());
drop policy if exists "org children read" on public.org_children;
create policy "org children read" on public.org_children for select using (public.is_org_admin(org_id) or public.is_admin());
-- org_codes: only through the functions below
grant select on public.organisations, public.org_members, public.org_children to authenticated;

-- 3. coverage: the school pays Khuluma directly; children in a covered organisation get an active licence until the cover date.
-- Families who already pay (active subscription or lifetime) are left exactly as they are.
create or replace function public.org_apply_cover(oid uuid) returns void language plpgsql security definer set search_path = public as $$
declare d date;
begin
  select covered_until into d from public.organisations where id = oid;
  if d is null or d < current_date then return; end if;
  insert into public.licences (child_id, status, paid_until, provider, provider_ref, updated_at)
    select oc.child_id, 'active', (d + 1)::timestamptz, 'school', oid::text, now() from public.org_children oc where oc.org_id = oid
  on conflict (child_id) do update set status = 'active', paid_until = excluded.paid_until, provider = 'school', provider_ref = excluded.provider_ref, updated_at = now()
    where public.licences.status in ('none','trial','cancelled') or public.licences.provider = 'school';
end $$;

-- 4. functions for organisation admins and staff
create or replace function public.org_create(oname text, okind text) returns uuid language plpgsql security definer set search_path = public as $$
declare oid uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  insert into public.organisations (name, kind) values (trim(oname), coalesce(nullif(okind,''),'school')) returning id into oid;
  insert into public.org_members (org_id, user_id, role, title) values (oid, auth.uid(), 'admin', 'Administrator');
  return oid;
end $$;

create or replace function public.org_code(oid uuid, crole text) returns text language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if not public.is_org_admin(oid) then raise exception 'Only the organisation administrator can do this' using errcode='42501'; end if;
  c := upper(substr(encode(extensions.gen_random_bytes(6),'hex'),1,8));
  insert into public.org_codes (code, org_id, role) values (c, oid, case when crole='admin' then 'admin' else 'staff' end);
  return c;
end $$;

create or replace function public.org_join(jcode text, jtitle text) returns uuid language plpgsql security definer set search_path = public as $$
declare r public.org_codes;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  select * into r from public.org_codes where code = upper(trim(jcode)) and expires_at > now();
  if r.code is null then raise exception 'This code is not valid or has expired. Ask your organisation for a new one.'; end if;
  insert into public.org_members (org_id, user_id, role, title) values (r.org_id, auth.uid(), r.role, nullif(trim(jtitle),''))
    on conflict (org_id, user_id) do update set role = case when excluded.role='admin' then 'admin' else public.org_members.role end, title = coalesce(excluded.title, public.org_members.title);
  return r.org_id;
end $$;

-- an admin who is already on a child's team (therapist or parent) adds that child to the organisation
create or replace function public.org_add_child(oid uuid, cid uuid, room text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_org_admin(oid) then raise exception 'Only the organisation administrator can do this' using errcode='42501'; end if;
  if not public.is_member(cid) then raise exception 'You can only add children whose board you are on' using errcode='42501'; end if;
  insert into public.org_children (org_id, child_id, classroom) values (oid, cid, nullif(trim(room),''))
    on conflict (org_id, child_id) do update set classroom = excluded.classroom;
  perform public.org_apply_cover(oid);
end $$;

create or replace function public.org_remove_child(oid uuid, cid uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_org_admin(oid) then raise exception 'Only the organisation administrator can do this' using errcode='42501'; end if;
  delete from public.org_children where org_id = oid and child_id = cid;
  update public.licences set status = 'none', paid_until = null, provider = null, provider_ref = null, updated_at = now()
    where child_id = cid and provider = 'school' and provider_ref = oid::text;
end $$;

-- assign a staff member to a child: teachers act like parents on the board; therapists must be approved therapists
create or replace function public.org_assign(oid uuid, cid uuid, uid uuid, arole text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_org_admin(oid) then raise exception 'Only the organisation administrator can do this' using errcode='42501'; end if;
  if not exists(select 1 from public.org_children where org_id = oid and child_id = cid) then raise exception 'Add the child to the organisation first'; end if;
  if not exists(select 1 from public.org_members where org_id = oid and user_id = uid) then raise exception 'This person is not in the organisation'; end if;
  if arole = 'therapist' and not exists(select 1 from public.profiles where id = uid and role = 'therapist' and approved) then
    raise exception 'Only approved therapists can be added as therapist. Add them as teacher instead.'; end if;
  insert into public.child_members (child_id, user_id, role) values (cid, uid, case when arole='therapist' then 'therapist' else 'teacher' end)
    on conflict (child_id, user_id) do nothing;
end $$;

create or replace function public.org_unassign(oid uuid, cid uuid, uid uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_org_admin(oid) then raise exception 'Only the organisation administrator can do this' using errcode='42501'; end if;
  if not exists(select 1 from public.org_children where org_id = oid and child_id = cid) then return; end if;
  delete from public.child_members where child_id = cid and user_id = uid and role in ('teacher','therapist');
end $$;

create or replace function public.org_remove_member(oid uuid, uid uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_org_admin(oid) then raise exception 'Only the organisation administrator can do this' using errcode='42501'; end if;
  if uid = auth.uid() then raise exception 'You cannot remove yourself'; end if;
  delete from public.child_members m using public.org_children oc where oc.org_id = oid and oc.child_id = m.child_id and m.user_id = uid and m.role = 'teacher';
  delete from public.org_members where org_id = oid and user_id = uid;
end $$;

-- what the signed-in person sees: their organisations, and (for admins) the children and staff
create or replace function public.my_orgs() returns json language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object(
    'id', o.id, 'name', o.name, 'kind', o.kind, 'covered_until', o.covered_until, 'role', m.role, 'title', m.title,
    'child_ids', (select coalesce(json_agg(oc.child_id),'[]'::json) from public.org_children oc where oc.org_id = o.id and public.is_member(oc.child_id)),
    'members', case when m.role='admin' then (select coalesce(json_agg(json_build_object('user_id',om.user_id,'role',om.role,'title',om.title,
        'name',coalesce(nullif(p.full_name,''),u.email),'email',u.email,'therapist',(p.role='therapist' and p.approved)) order by p.full_name),'[]'::json)
        from public.org_members om join auth.users u on u.id=om.user_id left join public.profiles p on p.id=om.user_id where om.org_id=o.id) else null end,
    'children', case when m.role='admin' then (select coalesce(json_agg(json_build_object('child_id',c.id,'name',c.display_name,'classroom',oc.classroom,
        'licence',(select l.status from public.licences l where l.child_id=c.id),
        'staff',(select coalesce(json_agg(json_build_object('user_id',cm.user_id,'role',cm.role)),'[]'::json) from public.child_members cm where cm.child_id=c.id and cm.user_id in (select user_id from public.org_members where org_id=o.id)))
        order by oc.classroom nulls last, c.display_name),'[]'::json)
        from public.org_children oc join public.children c on c.id=oc.child_id where oc.org_id=o.id) else null end
  ) order by o.name), '[]'::json)
  from public.org_members m join public.organisations o on o.id = m.org_id where m.user_id = auth.uid() $$;

-- 5. Khuluma admin: list organisations and switch coverage on by hand
create or replace function public.admin_orgs() returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admins only' using errcode='42501'; end if;
  return coalesce((select json_agg(json_build_object('id',o.id,'name',o.name,'kind',o.kind,'covered_until',o.covered_until,'created_at',o.created_at,
    'children',(select count(*) from public.org_children where org_id=o.id),'staff',(select count(*) from public.org_members where org_id=o.id),
    'admin_email',(select string_agg(u.email,', ') from public.org_members m join auth.users u on u.id=m.user_id where m.org_id=o.id and m.role='admin')) order by o.created_at desc)
    from public.organisations o),'[]'::json);
end $$;
create or replace function public.admin_cover_org(oid uuid, until date) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admins only' using errcode='42501'; end if;
  update public.organisations set covered_until = until where id = oid;
  perform public.org_apply_cover(oid);
end $$;

grant execute on function public.org_create(text,text), public.org_code(uuid,text), public.org_join(text,text), public.org_add_child(uuid,uuid,text),
  public.org_remove_child(uuid,uuid), public.org_assign(uuid,uuid,uuid,text), public.org_unassign(uuid,uuid,uuid), public.org_remove_member(uuid,uuid),
  public.my_orgs(), public.admin_orgs(), public.admin_cover_org(uuid,date), public.is_org_member(uuid), public.is_org_admin(uuid) to authenticated;
revoke execute on function public.org_apply_cover(uuid) from public, anon, authenticated;
