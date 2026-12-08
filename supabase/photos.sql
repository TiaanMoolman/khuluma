-- Khuluma AAC: personal photos per child. 50 photos included (fair use); once-off R349 raises it to 200; more = contact us.
-- Paste into Supabase (project khuluma) › SQL Editor › New query › Run. Safe to run again.

insert into public.app_settings (key, value) values ('photo_free','50'), ('photo_plus','200'), ('photo_plus_cents','34900')
  on conflict (key) do nothing;

alter table public.children add column if not exists photo_limit int;   -- null = the standard 50

-- the photo limit for one child (members only)
create or replace function public.child_photo_limit(cid uuid) returns json language plpgsql stable security definer set search_path = public as $$
declare lim int; std int; plus int; cents int;
begin
  if not public.is_member(cid) then return null; end if;
  select coalesce((select value::int from app_settings where key='photo_free'),50),
         coalesce((select value::int from app_settings where key='photo_plus'),200),
         coalesce((select value::int from app_settings where key='photo_plus_cents'),34900) into std, plus, cents;
  select photo_limit into lim from children where id = cid;
  return json_build_object('limit', coalesce(lim, std), 'standard', std, 'plus', plus, 'plus_cents', cents, 'upgraded', coalesce(lim, std) >= plus,
    'contact', (select value from app_settings where key='contact_email'));
end $$;
grant execute on function public.child_photo_limit(uuid) to authenticated;

-- admin: set a child's limit by hand (for "contact us" requests). Leave n empty to go back to the standard.
create or replace function public.admin_set_photo_limit(cid uuid, n int) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admins only' using errcode = '42501'; end if;
  update public.children set photo_limit = n where id = cid;
end $$;
grant execute on function public.admin_set_photo_limit(uuid, int) to authenticated;

-- the website shows the photo allowance and price before sign-in
create or replace function public.public_info() returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'trial_days', coalesce((select value::int from public.app_settings where key='trial_days'),7),
    'plans', (select json_agg(json_build_object('id',id,'name',name,'price_cents',price_cents,'period',period) order by sort) from public.plans where active),
    'photos', json_build_object(
      'free', coalesce((select value::int from public.app_settings where key='photo_free'),50),
      'plus', coalesce((select value::int from public.app_settings where key='photo_plus'),200),
      'plus_cents', coalesce((select value::int from public.app_settings where key='photo_plus_cents'),34900))) $$;
grant execute on function public.public_info() to anon, authenticated;
