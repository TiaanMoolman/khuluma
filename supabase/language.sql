-- Khuluma Language review: native-speaker speech therapists check and correct every word.
-- Approved words reach every Khuluma board (they are not personal information).
-- Paste into Supabase (project khuluma) › SQL Editor › New query › Run. Safe to run again; it removes no data.

create table if not exists public.lang_words (
  key text not null check (char_length(key) between 3 and 80),
  lang text not null check (lang in ('en','af','zu','xh','st')),
  text text not null check (char_length(text) between 1 and 80),
  status text not null default 'approved' check (status in ('approved','suggested')),
  note text check (char_length(note) <= 300),
  by_user uuid references auth.users(id) on delete set null,
  by_name text,
  updated_at timestamptz not null default now(),
  primary key (key, lang));
alter table public.lang_words enable row level security;

create table if not exists public.lang_reviewers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  langs text[] not null default '{}',
  added_at timestamptz not null default now());
alter table public.lang_reviewers enable row level security;
drop policy if exists "own reviewer row" on public.lang_reviewers;
create policy "own reviewer row" on public.lang_reviewers for select to authenticated using (user_id = auth.uid() or public.is_admin());

-- languages this person may review (Khuluma admins: all)
create or replace function public.my_review_langs() returns text[] language sql stable security definer set search_path = public as $$
  select case when public.is_admin() then array['af','zu','xh','st','en']
              else coalesce((select langs from public.lang_reviewers where user_id = auth.uid()), '{}') end $$;

-- everything recorded for one language, for reviewers
create or replace function public.review_list(lg text) returns setof public.lang_words language plpgsql stable security definer set search_path = public as $$
begin
  if not (lg = any(public.my_review_langs())) then raise exception 'Not a reviewer for this language' using errcode = '42501'; end if;
  return query select * from public.lang_words where lang = lg;
end $$;

create or replace function public.review_word(k text, lg text, txt text, st text, nt text) returns void language plpgsql security definer set search_path = public as $$
declare who text;
begin
  if not (lg = any(public.my_review_langs())) then raise exception 'Not a reviewer for this language' using errcode = '42501'; end if;
  select nullif(full_name,'') into who from public.profiles where id = auth.uid();
  insert into public.lang_words (key, lang, text, status, note, by_user, by_name, updated_at)
    values (k, lg, trim(txt), coalesce(st,'approved'), nullif(trim(coalesce(nt,'')),''), auth.uid(), who, now())
    on conflict (key, lang) do update set text = excluded.text, status = excluded.status, note = excluded.note,
      by_user = excluded.by_user, by_name = excluded.by_name, updated_at = now();
end $$;

create or replace function public.review_undo(k text, lg text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not (lg = any(public.my_review_langs())) then raise exception 'Not a reviewer for this language' using errcode = '42501'; end if;
  delete from public.lang_words where key = k and lang = lg;
end $$;

-- approved words for every board, by language: {"zu":{"core:want":"funa",...},...}
create or replace function public.lang_approved() returns json language sql stable security definer set search_path = public as $$
  select coalesce(json_object_agg(lang, m), '{}'::json) from (
    select lang, json_object_agg(key, text) as m from public.lang_words where status = 'approved' group by lang) x $$;

-- Khuluma admin: add or change a reviewer by email (empty list removes them)
create or replace function public.admin_set_reviewer(mail text, ls text[]) returns void language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  if not public.is_admin() then raise exception 'Admins only' using errcode = '42501'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(mail));
  if uid is null then raise exception 'No Khuluma account with that email. Ask them to sign up first.' using errcode = '22023'; end if;
  if coalesce(array_length(ls,1),0) = 0 then delete from public.lang_reviewers where user_id = uid;
  else insert into public.lang_reviewers (user_id, langs) values (uid, ls) on conflict (user_id) do update set langs = excluded.langs; end if;
end $$;

create or replace function public.admin_reviewers() returns table(email text, name text, langs text[], approved bigint) language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admins only' using errcode = '42501'; end if;
  return query select u.email::text, p.full_name, r.langs, (select count(*) from public.lang_words w where w.by_user = r.user_id)
    from public.lang_reviewers r join auth.users u on u.id = r.user_id left join public.profiles p on p.id = r.user_id order by u.email;
end $$;

grant execute on function public.lang_approved() to anon, authenticated;
grant execute on function public.my_review_langs(), public.review_list(text), public.review_word(text,text,text,text,text),
  public.review_undo(text,text), public.admin_set_reviewer(text,text[]), public.admin_reviewers() to authenticated;
