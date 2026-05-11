-- Global affiliate defaults, click burst throttling, click-based earnings RPCs

-- ---------------------------------------------------------------------------
-- App settings (admin-only; service role / Edge Functions bypass RLS)
-- ---------------------------------------------------------------------------
create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

drop trigger if exists app_settings_updated_at on public.app_settings;
create trigger app_settings_updated_at
  before update on public.app_settings
  for each row execute function public.set_updated_at();

insert into public.app_settings (key, value)
values ('affiliate_defaults', jsonb_build_object('conversion_rate', 0.02))
on conflict (key) do nothing;

alter table public.app_settings enable row level security;

create policy "admin_app_settings_all" on public.app_settings for all using (
  exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin')
);

-- ---------------------------------------------------------------------------
-- Throttle duplicate clicks (same link + user agent within a short window)
-- ---------------------------------------------------------------------------
create or replace function public.track_click(
  p_link_code text,
  p_page_path text default '/',
  p_referrer text default null,
  p_user_agent text default null,
  p_meta jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_link_id uuid;
  v_product_id uuid;
begin
  select al.id, p.id
  into v_link_id, v_product_id
  from public.affiliate_links al
  left join public.products p on p.primary_affiliate_link_id = al.id
  where al.link_code = p_link_code
  limit 1;

  if v_link_id is null then
    return;
  end if;

  if exists (
    select 1
    from public.clicks c
    where c.affiliate_link_id = v_link_id
      and coalesce(c.user_agent, '') = coalesce(p_user_agent, '')
      and c.created_at > now() - interval '5 seconds'
    limit 1
  ) then
    return;
  end if;

  insert into public.clicks (affiliate_link_id, product_id, page_path, referrer, user_agent, meta)
  values (v_link_id, v_product_id, coalesce(p_page_path, '/'), p_referrer, p_user_agent, coalesce(p_meta, '{}'::jsonb));
end;
$$;

grant execute on function public.track_click(text, text, text, text, jsonb) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Admin: read / update affiliate defaults (conversion rate, etc.)
-- ---------------------------------------------------------------------------
create or replace function public.get_affiliate_defaults()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  is_admin boolean;
  v jsonb;
begin
  select exists (
    select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin'
  ) into is_admin;
  if not is_admin then raise exception 'forbidden'; end if;

  select coalesce(value, '{}'::jsonb) into v
  from public.app_settings
  where key = 'affiliate_defaults';

  if v is null then
    v := jsonb_build_object('conversion_rate', 0.02);
  end if;

  return v;
end;
$$;

grant execute on function public.get_affiliate_defaults() to authenticated;

create or replace function public.set_affiliate_defaults(p_patch jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  is_admin boolean;
  merged jsonb;
begin
  select exists (
    select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin'
  ) into is_admin;
  if not is_admin then raise exception 'forbidden'; end if;

  select coalesce(value, '{}'::jsonb) into merged from public.app_settings where key = 'affiliate_defaults';
  if merged is null then merged := '{}'::jsonb; end if;
  merged := merged || coalesce(p_patch, '{}'::jsonb);

  insert into public.app_settings (key, value)
  values ('affiliate_defaults', merged)
  on conflict (key) do update set value = excluded.value, updated_at = now();

  return merged;
end;
$$;

grant execute on function public.set_affiliate_defaults(jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- Click-based estimated earnings (clicks × conversion × price × commission%)
-- ---------------------------------------------------------------------------
create or replace function public.dashboard_affiliate_click_estimates(p_days int default 30)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  is_admin boolean;
  conv numeric := 0.02;
  period_clicks bigint;
  est_total numeric := 0;
  by_product jsonb;
  monthly_clicks bigint;
  monthly_est numeric := 0;
  daily_clicks bigint;
  daily_est numeric := 0;
begin
  select exists (
    select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin'
  ) into is_admin;
  if not is_admin then raise exception 'forbidden'; end if;

  select coalesce((value->>'conversion_rate')::numeric, 0.02) into conv
  from public.app_settings where key = 'affiliate_defaults';

  select count(*) into period_clicks
  from public.clicks c
  where c.created_at >= now() - (p_days || ' days')::interval;

  with pc as (
    select c.product_id, count(*)::bigint as clicks
    from public.clicks c
    where c.created_at >= now() - (p_days || ' days')::interval
      and c.product_id is not null
    group by c.product_id
  ),
  agg as (
    select
      p.id,
      p.title,
      coalesce(pc.clicks, 0)::bigint as clicks,
      coalesce(p.price_numeric, 0) as price_numeric,
      coalesce(p.commission_percent, 0) as commission_percent,
      (coalesce(pc.clicks, 0)::numeric * conv * coalesce(p.price_numeric, 0) * (coalesce(p.commission_percent, 0) / 100.0)) as est
    from public.products p
    left join pc on pc.product_id = p.id
  )
  select
    coalesce((select sum(a.est) from agg a), 0),
    coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'product_id', a.id,
            'title', a.title,
            'clicks', a.clicks,
            'price_numeric', a.price_numeric,
            'commission_percent', a.commission_percent,
            'estimated_earnings', round(a.est::numeric, 2)
          )
          order by a.clicks desc, a.title asc
        )
        from agg a
        where a.clicks > 0
      ),
      '[]'::jsonb
    )
  into est_total, by_product;

  with pcm as (
    select c.product_id, count(*)::bigint as clicks
    from public.clicks c
    where c.created_at >= date_trunc('month', now())
      and c.product_id is not null
    group by c.product_id
  )
  select coalesce(sum(
    c.clicks::numeric * conv * coalesce(p.price_numeric, 0) * (coalesce(p.commission_percent, 0) / 100.0)
  ), 0)
  into monthly_est
  from pcm c
  join public.products p on p.id = c.product_id;

  select count(*) into monthly_clicks
  from public.clicks c
  where c.created_at >= date_trunc('month', now());

  with pcd as (
    select c.product_id, count(*)::bigint as clicks
    from public.clicks c
    where c.created_at::date = (timezone('utc', now()))::date
      and c.product_id is not null
    group by c.product_id
  )
  select coalesce(sum(
    c.clicks::numeric * conv * coalesce(p.price_numeric, 0) * (coalesce(p.commission_percent, 0) / 100.0)
  ), 0)
  into daily_est
  from pcd c
  join public.products p on p.id = c.product_id;

  select count(*) into daily_clicks
  from public.clicks c
  where c.created_at::date = (timezone('utc', now()))::date;

  return jsonb_build_object(
    'conversion_rate', conv,
    'period_days', p_days,
    'period_clicks', period_clicks,
    'estimated_earnings_period', round(est_total::numeric, 2),
    'by_product', coalesce(by_product, '[]'::jsonb),
    'monthly_clicks', monthly_clicks,
    'estimated_earnings_month', round(monthly_est::numeric, 2),
    'daily_clicks', daily_clicks,
    'estimated_earnings_today', round(daily_est::numeric, 2)
  );
end;
$$;

grant execute on function public.dashboard_affiliate_click_estimates(int) to authenticated;
