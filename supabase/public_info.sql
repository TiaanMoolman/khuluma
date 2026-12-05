-- Khuluma: plans and free-trial length that the sign-up page can read before anyone signs in. Safe to run again.
create or replace function public.public_info() returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'trial_days', coalesce((select value::int from public.app_settings where key='trial_days'),7),
    'plans', (select json_agg(json_build_object('id',id,'name',name,'price_cents',price_cents,'period',period) order by sort) from public.plans where active)) $$;
grant execute on function public.public_info() to anon, authenticated;
