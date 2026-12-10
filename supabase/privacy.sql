-- Khuluma privacy by design: as little readable personal information in the cloud as possible.
--   * private notes (assessments, goals, observations) and shared photos/recordings are scrambled on the device
--     with the child's family key before they are uploaded; the server only stores unreadable text
--   * each team member gets the family key wrapped for their own account (child_keys); nobody at Khuluma can open it
--   * photos and voice recordings stay on the family's device unless a parent switches sharing on
--   * delete my account
-- Run AFTER assess.sql, goals.sql and orgs.sql.
-- Paste into Supabase (project khuluma) › SQL Editor › New query › Run. Safe to run again; it removes no existing data.

-- ---------- columns ----------
alter table public.profiles add column if not exists pub_key jsonb;        -- public half of the person's key pair
alter table public.profiles add column if not exists priv_box jsonb;       -- private half, locked with their password on their device
alter table public.children add column if not exists key_check text;       -- proves a family code is right; unreadable without it
alter table public.children add column if not exists share_media boolean;  -- null = older child (sharing stays as it was), false = device only
alter table public.children alter column share_media set default false;   -- new children: photos and recordings stay on the device
alter table public.children alter column created_by drop not null;        -- lets an account be deleted while the child stays with the team

do $$ begin
  if to_regclass('public.goals') is not null then alter table public.goals add column if not exists enc text; end if;
  if to_regclass('public.observations') is not null then alter table public.observations add column if not exists enc text; end if;
end $$;

-- ---------- the family key, wrapped for each team member ----------
create table if not exists public.child_keys (
  child_id uuid not null references public.children(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  box jsonb not null,                       -- the family key, readable only with this person's private key
  created_at timestamptz not null default now(),
  primary key (child_id, user_id));
alter table public.child_keys enable row level security;
drop policy if exists "own key" on public.child_keys;
create policy "own key" on public.child_keys for select to authenticated using (user_id = auth.uid());
grant select on public.child_keys to authenticated;

-- ---------- functions ----------
create or replace function public.set_my_keys(pub jsonb, box jsonb) returns void language sql security definer set search_path = public as
$$ update public.profiles set pub_key = pub, priv_box = box where id = auth.uid() $$;

create or replace function public.my_keys() returns json language sql stable security definer set search_path = public as
$$ select json_build_object('pub', pub_key, 'box', priv_box) from public.profiles where id = auth.uid() $$;

create or replace function public.child_privacy(cid uuid) returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'share_media', c.share_media,
    'key_check', c.key_check,
    'has_parent', exists(select 1 from public.child_members m where m.child_id = c.id and m.role = 'parent'),
    'can_share', public.member_role(c.id) = 'parent'
                 or (public.member_role(c.id) = 'lead' and not exists(select 1 from public.child_members m where m.child_id = c.id and m.role = 'parent')))
  from public.children c where c.id = cid and public.is_member(cid) $$;

-- the first team member to need a family key creates it; returns false if someone else already did
create or replace function public.set_key_check(cid uuid, chk text) returns boolean language plpgsql security definer set search_path = public as $$
begin
  if not public.is_member(cid) then raise exception 'Not on this child''s team' using errcode = '42501'; end if;
  update public.children set key_check = chk where id = cid and key_check is null;
  return found;
end $$;

-- a parent (or the lead therapist when no parent is on the team) starts a new family code; old private notes stay unreadable
create or replace function public.reset_child_key(cid uuid, chk text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not (public.member_role(cid) = 'parent' or public.member_role(cid) = 'lead') then raise exception 'Only a parent or the lead therapist can do this' using errcode = '42501'; end if;
  update public.children set key_check = chk where id = cid;
  delete from public.child_keys where child_id = cid;
end $$;

create or replace function public.set_share_media(cid uuid, share boolean) returns void language plpgsql security definer set search_path = public as $$
begin
  if not (public.member_role(cid) = 'parent'
          or (public.member_role(cid) = 'lead' and not exists(select 1 from public.child_members m where m.child_id = cid and m.role = 'parent'))) then
    raise exception 'Only a parent can change this' using errcode = '42501'; end if;
  update public.children set share_media = share where id = cid;
end $$;

-- team members, their public keys, and the key their family-key copy was made for
create or replace function public.team_keys(cid uuid) returns table(user_id uuid, pub_key jsonb, box_for text) language sql stable security definer set search_path = public as $$
  select m.user_id, p.pub_key, k.box->>'for'
  from public.child_members m left join public.profiles p on p.id = m.user_id
  left join public.child_keys k on k.child_id = m.child_id and k.user_id = m.user_id
  where m.child_id = cid and public.is_member(cid) $$;

create or replace function public.put_child_key(cid uuid, uid uuid, box jsonb) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_member(cid) or not exists(select 1 from public.child_members where child_id = cid and user_id = uid) then
    raise exception 'Not on this child''s team' using errcode = '42501'; end if;
  insert into public.child_keys (child_id, user_id, box) values (cid, uid, box)
    on conflict (child_id, user_id) do update set box = excluded.box, created_at = now();
end $$;

-- ---------- delete my account ----------
-- a child goes with the account when this person is the child's only parent, or the only person on the team
create or replace function public.account_deletion_preview() returns json language sql stable security definer set search_path = public as $$
  with mine as (
    select m.child_id, m.role, c.display_name,
      (m.role = 'parent' and not exists(select 1 from public.child_members o where o.child_id = m.child_id and o.role = 'parent' and o.user_id <> m.user_id))
      or not exists(select 1 from public.child_members o where o.child_id = m.child_id and o.user_id <> m.user_id) as goes
    from public.child_members m join public.children c on c.id = m.child_id where m.user_id = auth.uid())
  select json_build_object(
    'deleted', coalesce((select json_agg(json_build_object('id', child_id, 'name', display_name)) from mine where goes), '[]'::json),
    'kept', coalesce((select json_agg(json_build_object('id', child_id, 'name', display_name)) from mine where not goes), '[]'::json),
    'paying', coalesce((select json_agg(mine.display_name) from mine join public.licences l on l.child_id = mine.child_id
                        where mine.goes and l.status in ('trial','active') and coalesce(l.provider,'') = 'paystack'), '[]'::json)) $$;

create or replace function public.delete_my_account() returns void language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); r record; nxt uuid;
begin
  if me is null then raise exception 'Not signed in' using errcode = '42501'; end if;
  if json_array_length(public.account_deletion_preview()->'paying') > 0 then
    raise exception 'Cancel the subscription first (Settings › Account › Cancel plan), then delete your account.' using errcode = '42501'; end if;
  perform set_config('khuluma.deleting', '1', true);
  for r in select p->>'id' as id from json_array_elements(public.account_deletion_preview()->'deleted') p loop
    delete from public.children where id = r.id::uuid;
  end loop;
  for r in select child_id from public.child_members where user_id = me and role = 'lead' loop
    if not exists(select 1 from public.child_members where child_id = r.child_id and role = 'lead' and user_id <> me) then
      select user_id into nxt from public.child_members where child_id = r.child_id and role = 'therapist' order by added_at limit 1;
      if nxt is not null then update public.child_members set role = 'lead' where child_id = r.child_id and user_id = nxt; end if;
    end if;
  end loop;
  delete from public.child_members where user_id = me;
  begin update storage.objects set owner = null where owner = me; exception when others then null; end;   -- files the team keeps
  delete from auth.users where id = me;
end $$;

-- a child always keeps a lead therapist, except while an account is being deleted
create or replace function public.guard_members() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if coalesce(current_setting('khuluma.deleting', true), '') = '1' then return case when tg_op = 'DELETE' then old else new end; end if;
  if old.role = 'lead' and not exists(select 1 from public.child_members
       where child_id = old.child_id and role = 'lead' and user_id <> old.user_id) then
    if tg_op = 'DELETE' and not exists(select 1 from public.children where id = old.child_id) then return old; end if;
    if tg_op = 'DELETE' or new.role <> 'lead' then
      raise exception 'Make another therapist the lead first' using errcode = '42501';
    end if;
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;

-- older private notes saved before this update: the first team member with the family key scrambles them in place
-- (the content stays the same, it only becomes unreadable without the family key)
create or replace function public.seal_old(kind text, rid uuid, sealed text) returns void language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  if sealed is null or left(sealed,3) <> 'k1:' then raise exception 'Not scrambled' using errcode = '22023'; end if;
  if kind = 'assessment' then
    select child_id into cid from public.assessments where id = rid;
    if cid is null or not public.is_member(cid) then raise exception 'Not on this child''s team' using errcode = '42501'; end if;
    update public.assessments set data = jsonb_build_object('enc', sealed) where id = rid and not (data ? 'enc');
  elsif kind = 'goal' then
    select child_id into cid from public.goals where id = rid;
    if cid is null or not public.is_member(cid) then raise exception 'Not on this child''s team' using errcode = '42501'; end if;
    update public.goals set enc = sealed, title = '🔒', area = null, words = '{}', context = '', criterion = '', baseline = '' where id = rid and enc is null;
  elsif kind = 'observation' then
    select child_id into cid from public.observations where id = rid;
    if cid is null or not public.is_member(cid) then raise exception 'Not on this child''s team' using errcode = '42501'; end if;
    update public.observations set enc = sealed, place = '', note = '' where id = rid and enc is null;
  end if;
end $$;

-- the contact address for the privacy notice, with everything public_info already gave
create or replace function public.public_info() returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'trial_days', coalesce((select value::int from public.app_settings where key='trial_days'),7),
    'plans', (select json_agg(json_build_object('id',id,'name',name,'price_cents',price_cents,'period',period) order by sort) from public.plans where active),
    'photos', json_build_object(
      'free', coalesce((select value::int from public.app_settings where key='photo_free'),50),
      'plus', coalesce((select value::int from public.app_settings where key='photo_plus'),200),
      'plus_cents', coalesce((select value::int from public.app_settings where key='photo_plus_cents'),34900)),
    'contact', (select value from public.app_settings where key='contact_email')) $$;
grant execute on function public.public_info() to anon, authenticated;

-- parents may also remove their child's photos and recordings from the cloud
drop policy if exists "therapists delete media" on storage.objects;
drop policy if exists "team deletes media" on storage.objects;
create policy "team deletes media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.member_role(((storage.foldername(name))[1])::uuid) in ('lead','therapist','parent'));

grant execute on function public.set_my_keys(jsonb, jsonb), public.my_keys(), public.child_privacy(uuid), public.set_key_check(uuid, text),
  public.reset_child_key(uuid, text), public.set_share_media(uuid, boolean), public.team_keys(uuid), public.put_child_key(uuid, uuid, jsonb),
  public.account_deletion_preview(), public.delete_my_account(), public.seal_old(text, uuid, text) to authenticated;
