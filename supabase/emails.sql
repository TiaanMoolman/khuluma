-- Khuluma AAC: tips emails from the administrator page (Emails tab) to parents and therapists, with unsubscribe.
-- Paste this whole file into Supabase (project khuluma) › SQL Editor › New query, then press Run. It is safe to run again.
-- Sending is done by the email function (hyper-responder) with the Resend key that already sends the sign-up emails.

-- ---------- who said "no more tips emails" (one private token per person for the unsubscribe link) ----------
create table if not exists public.email_prefs (
  user_id uuid primary key references auth.users on delete cascade,
  token uuid not null unique default gen_random_uuid(),
  tips boolean not null default true,
  changed_at timestamptz not null default now()
);
alter table public.email_prefs enable row level security;
revoke all on public.email_prefs from anon, authenticated;   -- only the email function (service role) reads or changes it

-- ---------- what was sent ----------
create table if not exists public.email_sends (
  id bigserial primary key,
  subject text not null,
  body text not null,
  audience text not null,
  sent_by uuid references auth.users on delete set null,
  sent_at timestamptz not null default now(),
  recipients int not null default 0,
  failed int not null default 0
);
alter table public.email_sends enable row level security;
revoke all on public.email_sends from anon, authenticated;

-- ---------- the people in an audience, without anyone who unsubscribed (email function only) ----------
create or replace function public.email_recipients(aud text) returns table(user_id uuid, email text, name text, token uuid)
language plpgsql security definer set search_path = public as $$
begin
  insert into public.email_prefs (user_id)
    select p.id from public.profiles p on conflict (user_id) do nothing;
  return query
    select p.id, u.email::text, coalesce(nullif(p.full_name,''),'')::text, e.token
    from public.profiles p join auth.users u on u.id = p.id join public.email_prefs e on e.user_id = p.id
    where e.tips and u.email is not null and u.email_confirmed_at is not null
      and case aud
            when 'parents' then p.role <> 'therapist'
            when 'therapists' then p.role = 'therapist' and not coalesce(p.rejected, false)
            when 'approved' then p.role = 'therapist' and coalesce(p.approved, false)
            when 'all' then not (p.role = 'therapist' and coalesce(p.rejected, false))
            else false end;
end $$;
revoke all on function public.email_recipients(text) from public, anon, authenticated;
grant execute on function public.email_recipients(text) to service_role;

-- ---------- for the administrator page: how many people each audience reaches, and the history ----------
create or replace function public.admin_email_overview() returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admins only' using errcode = '42501'; end if;
  return json_build_object(
    'parents', (select count(*) from public.profiles p join auth.users u on u.id=p.id left join public.email_prefs e on e.user_id=p.id
                 where p.role <> 'therapist' and coalesce(e.tips,true) and u.email_confirmed_at is not null),
    'therapists', (select count(*) from public.profiles p join auth.users u on u.id=p.id left join public.email_prefs e on e.user_id=p.id
                 where p.role = 'therapist' and not coalesce(p.rejected,false) and coalesce(e.tips,true) and u.email_confirmed_at is not null),
    'approved', (select count(*) from public.profiles p join auth.users u on u.id=p.id left join public.email_prefs e on e.user_id=p.id
                 where p.role = 'therapist' and coalesce(p.approved,false) and coalesce(e.tips,true) and u.email_confirmed_at is not null),
    'unsubscribed', (select count(*) from public.email_prefs where not tips),
    'history', coalesce((select json_agg(json_build_object('id',s.id,'subject',s.subject,'audience',s.audience,'sent_at',s.sent_at,'recipients',s.recipients,'failed',s.failed) order by s.sent_at desc)
                 from (select * from public.email_sends order by sent_at desc limit 50) s), '[]'::json));
end $$;
grant execute on function public.admin_email_overview() to authenticated;
