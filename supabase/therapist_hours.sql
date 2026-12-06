-- Khuluma AAC: therapist hours. Therapists get free board time each day (default 1 hour, across all their children).
-- After that they can buy hour packs. Time is counted on the server in 5-minute steps, so clearing the browser does not reset it.
-- Run in the Supabase SQL Editor of the khuluma project, after billing_update.sql and paystack.sql. Safe to run again.

do $$ begin
  if to_regclass('public.licences') is null then raise exception 'STOP: this is not the Khuluma project'; end if;
end $$;

alter table public.profiles add column if not exists hour_credit_min int not null default 0;
alter table public.profiles add column if not exists free_min int;   -- own free minutes a day for one therapist (empty = the standard amount)
insert into public.app_settings values ('therapist_free_min','60') on conflict (key) do nothing;

create table if not exists public.hour_packs (
  id text primary key, name text not null, hours int not null, price_cents int not null,
  active boolean not null default true, sort int not null default 0);
insert into public.hour_packs values
  ('hours_2','2 extra hours',2,8900,true,1),
  ('hours_5','5 extra hours',5,14900,true,2),
  ('hours_10','10 extra hours',10,24900,true,3),
  ('hours_20','20 extra hours',20,34900,true,4)
on conflict (id) do nothing;
alter table public.hour_packs enable row level security;
drop policy if exists "anyone reads hour packs" on public.hour_packs;
create policy "anyone reads hour packs" on public.hour_packs for select to anon, authenticated using (active);

create table if not exists public.therapist_ticks (
  id bigserial primary key, therapist_id uuid not null references auth.users on delete cascade,
  child_id uuid references public.children on delete set null, at timestamptz not null default now(), paid boolean not null default false);
create index if not exists therapist_ticks_by_day on public.therapist_ticks (therapist_id, at);
alter table public.therapist_ticks enable row level security;   -- no policies: only the functions below can read or write it

-- minutes a therapist has used today (South African day)
create or replace function public.therapist_used_today(uid uuid) returns int language sql stable security definer set search_path = public as $$
  select (count(*) * 5)::int from public.therapist_ticks
  where therapist_id = uid and (at at time zone 'Africa/Johannesburg')::date = (now() at time zone 'Africa/Johannesburg')::date $$;

create or replace function public.therapist_hours() returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'free_min', coalesce((select free_min from public.profiles where id = auth.uid()),(select value::int from public.app_settings where key='therapist_free_min'),60),
    'used_today', public.therapist_used_today(auth.uid()),
    'credit_min', coalesce((select hour_credit_min from public.profiles where id = auth.uid()),0),
    'packs', coalesce((select json_agg(json_build_object('id',id,'name',name,'hours',hours,'price_cents',price_cents) order by sort) from public.hour_packs where active),'[]'::json)) $$;

-- called by the board every 5 minutes while a therapist has a child's board open
create or replace function public.therapist_tick(cid uuid) returns json language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); free int; used int; credit int; last timestamptz;
begin
  if cid is null then   -- a therapist using the board without a child open
    if not exists (select 1 from public.profiles where id = uid and role = 'therapist') then raise exception 'Therapists only' using errcode = '42501'; end if;
  elsif not public.is_therapist(cid) then raise exception 'Not this child''s therapist' using errcode = '42501'; end if;
  free := coalesce((select free_min from public.profiles where id = uid),(select value::int from public.app_settings where key='therapist_free_min'),60);
  select max(at) into last from public.therapist_ticks where therapist_id = uid;
  used := public.therapist_used_today(uid);
  select hour_credit_min into credit from public.profiles where id = uid;
  credit := coalesce(credit,0);
  -- every step that is saved was allowed; a new step is saved at most once per 5 minutes
  if last is null or last < now() - interval '4 minutes' then
    if used < free then
      insert into public.therapist_ticks (therapist_id, child_id) values (uid, cid); used := used + 5;
    elsif credit >= 5 then
      update public.profiles set hour_credit_min = hour_credit_min - 5 where id = uid; credit := credit - 5;
      insert into public.therapist_ticks (therapist_id, child_id, paid) values (uid, cid, true); used := used + 5;
    else
      return json_build_object('ok', false, 'free_min', free, 'used_today', used, 'credit_min', credit, 'left_min', 0);
    end if;
  end if;
  return json_build_object('ok', true, 'free_min', free, 'used_today', used, 'credit_min', credit,
                           'left_min', greatest(free - used, 0) + credit);
end $$;

-- admin: how each therapist used the board in the last 7 days (flags use mostly outside working hours)
create or replace function public.admin_therapist_usage() returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admins only' using errcode = '42501'; end if;
  return coalesce((select json_agg(r order by r.minutes desc) from (
    select p.id, coalesce(nullif(p.full_name,''),u.email) as name, u.email, p.hpcsa, p.hour_credit_min as credit_min,
      (count(t.id) * 5)::int as minutes,
      (count(t.id) filter (where extract(isodow from t.at at time zone 'Africa/Johannesburg') > 5
                             or extract(hour from t.at at time zone 'Africa/Johannesburg') not between 7 and 17) * 5)::int as after_hours,
      (count(t.id) filter (where t.paid) * 5)::int as paid_minutes,
      count(distinct (t.at at time zone 'Africa/Johannesburg')::date)::int as days
    from public.therapist_ticks t join public.profiles p on p.id = t.therapist_id join auth.users u on u.id = t.therapist_id
    where t.at > now() - interval '7 days'
    group by p.id, p.full_name, u.email, p.hpcsa, p.hour_credit_min) r), '[]'::json);
end $$;

-- payments for hour packs (called by the payment function with the service key)
create or replace function public.add_hour_credit(uid uuid, minutes int) returns void language sql security definer set search_path = public as $$
  update public.profiles set hour_credit_min = hour_credit_min + minutes where id = uid $$;
revoke execute on function public.add_hour_credit(uuid, int) from public, anon, authenticated;

grant execute on function public.therapist_hours(), public.therapist_tick(uuid), public.admin_therapist_usage() to authenticated;
revoke execute on function public.therapist_used_today(uuid) from public, anon, authenticated;

-- ---------- update 6 Dec 2026: 1 free hour a day; packs 2 h R89, 5 h R149, 10 h R249, 20 h R349 ----------
update public.app_settings set value = '60' where key = 'therapist_free_min';
insert into public.hour_packs (id,name,hours,price_cents,active,sort) values
  ('hours_2','2 extra hours',2,8900,true,1),('hours_5','5 extra hours',5,14900,true,2),
  ('hours_10','10 extra hours',10,24900,true,3),('hours_20','20 extra hours',20,34900,true,4)
on conflict (id) do update set name=excluded.name, hours=excluded.hours, price_cents=excluded.price_cents, active=true, sort=excluded.sort;

-- ---------- update 6 Dec 2026: own daily free time per therapist (admin) ----------
alter table public.profiles add column if not exists free_min int;
create or replace function public.admin_set_free_time(em text, minutes int) returns text language plpgsql security definer set search_path = public as $$
declare uid uuid; nm text;
begin
  if not public.is_admin() then raise exception 'Admins only' using errcode = '42501'; end if;
  select u.id, coalesce(nullif(p.full_name,''),u.email) into uid, nm from auth.users u join public.profiles p on p.id = u.id where lower(u.email) = lower(trim(em));
  if uid is null then raise exception 'No Khuluma account with that email'; end if;
  update public.profiles set free_min = case when minutes is null or minutes < 0 then null else minutes end where id = uid;
  return nm;
end $$;
create or replace function public.admin_free_time_list() returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admins only' using errcode = '42501'; end if;
  return coalesce((select json_agg(json_build_object('name',coalesce(nullif(p.full_name,''),u.email),'email',u.email,'free_min',p.free_min) order by u.email)
    from public.profiles p join auth.users u on u.id = p.id where p.free_min is not null),'[]'::json);
end $$;
grant execute on function public.admin_set_free_time(text,int), public.admin_free_time_list() to authenticated;
