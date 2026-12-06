-- Khuluma AAC: sign-ups list for the admin page + an email to the admin for every new sign-up.
-- Paste this whole file into Supabase (project khuluma) › SQL Editor › New query, then press Run. It is safe to run again.

-- ---------- 1. everyone who signed up, newest first ----------
create or replace function public.admin_signups() returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admins only' using errcode = '42501'; end if;
  return coalesce((select json_agg(r order by r.created_at desc) from (
    select p.id, coalesce(nullif(p.full_name,''), '') as name, u.email, p.role, p.profession, p.hpcsa,
      p.approved, p.rejected, p.created_at, u.last_sign_in_at,
      (select count(*) from public.child_members m where m.user_id = p.id)::int as children,
      (select string_agg(distinct c.display_name, ', ') from public.child_members m join public.children c on c.id = m.child_id where m.user_id = p.id) as child_names,
      (select string_agg(distinct l.status, ', ') from public.child_members m join public.licences l on l.child_id = m.child_id where m.user_id = p.id) as plans,
      (select max(t.at) from public.therapist_ticks t where t.therapist_id = p.id) as last_board_use
    from public.profiles p join auth.users u on u.id = p.id) r), '[]'::json);
end $$;
grant execute on function public.admin_signups() to authenticated;

-- ---------- 2. email the admin when someone signs up ----------
create extension if not exists pg_net with schema extensions;

-- a private random key so only this database can ask the email function to send (nobody can read this table from the app)
create table if not exists public.hook_secret (id int primary key default 1 check (id = 1), value text not null);
alter table public.hook_secret enable row level security;
revoke all on public.hook_secret from anon, authenticated;
insert into public.hook_secret (id, value) values (1, encode(extensions.gen_random_bytes(24), 'hex')) on conflict (id) do nothing;

create or replace function public.notify_signup() returns trigger language plpgsql security definer set search_path = public, extensions as $$
begin
  begin
    perform net.http_post(
      url := 'https://nqwjfinmgpnpzqrtzzss.supabase.co/functions/v1/hyper-responder',
      body := jsonb_build_object('signup', new.id),
      headers := jsonb_build_object('Content-Type','application/json','x-khuluma-hook',(select value from public.hook_secret where id = 1)));
  exception when others then null;   -- never stop a sign-up because the email failed
  end;
  return new;
end $$;
drop trigger if exists on_profile_created_notify on public.profiles;
create trigger on_profile_created_notify after insert on public.profiles
  for each row execute function public.notify_signup();
