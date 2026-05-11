-- Affiliate admin + analytics schema (Supabase / PostgreSQL)
-- Apply in Supabase SQL Editor or: supabase db push

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users; role drives admin RLS)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Auto-create profile on signup (default role: user — promote admin in SQL)
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'user'
  );
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Categories & tags
-- ---------------------------------------------------------------------------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Affiliate links (reusable; products attach primary link)
-- ---------------------------------------------------------------------------
create table public.affiliate_links (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  destination_url text not null,
  link_code text not null unique,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger affiliate_links_updated_at
  before update on public.affiliate_links
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Products
-- ---------------------------------------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  short_description text,
  description text,
  price_display text,
  price_numeric numeric(12, 2) default 0,
  currency text not null default 'USD',
  discount_info text,
  rating numeric(3, 2) default 0,
  review_count int not null default 0,
  primary_image_url text,
  gallery_urls text[] not null default '{}',
  accent_class text default 'from-indigo-500/20 to-blue-500/10',
  featured boolean not null default false,
  published boolean not null default false,
  sort_order int not null default 0,
  commission_percent numeric(6, 2) not null default 20,
  estimated_monthly_sales int not null default 0,
  category_id uuid references public.categories (id) on delete set null,
  primary_affiliate_link_id uuid references public.affiliate_links (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create index products_published_idx on public.products (published);
create index products_featured_idx on public.products (featured);

create table public.product_tags (
  product_id uuid not null references public.products (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete cascade,
  primary key (product_id, tag_id)
);

-- ---------------------------------------------------------------------------
-- Blog
-- ---------------------------------------------------------------------------
create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text,
  content jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'published')),
  featured_image_url text,
  author_id uuid references auth.users (id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger blog_posts_updated_at
  before update on public.blog_posts
  for each row execute function public.set_updated_at();

create table public.blog_post_categories (
  post_id uuid not null references public.blog_posts (id) on delete cascade,
  category_id uuid not null references public.categories (id) on delete cascade,
  primary key (post_id, category_id)
);

create table public.blog_post_tags (
  post_id uuid not null references public.blog_posts (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete cascade,
  primary key (post_id, tag_id)
);

-- ---------------------------------------------------------------------------
-- SEO metadata (polymorphic: product | blog_post | site)
-- ---------------------------------------------------------------------------
create table public.seo_metadata (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null check (entity_type in ('product', 'blog_post', 'site')),
  entity_id uuid,
  meta_title text,
  meta_description text,
  keywords text[] not null default '{}',
  og_image_url text,
  canonical_url text,
  json_ld jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (entity_type, entity_id)
);

create trigger seo_metadata_updated_at
  before update on public.seo_metadata
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Media registry (files live in Supabase Storage bucket "media")
-- ---------------------------------------------------------------------------
create table public.media (
  id uuid primary key default gen_random_uuid(),
  bucket text not null default 'media',
  path text not null,
  public_url text not null,
  alt_text text,
  mime_type text,
  bytes bigint,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (bucket, path)
);

-- ---------------------------------------------------------------------------
-- Clicks & reports
-- ---------------------------------------------------------------------------
create table public.clicks (
  id uuid primary key default gen_random_uuid(),
  affiliate_link_id uuid not null references public.affiliate_links (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  event_type text not null default 'outbound',
  page_path text not null default '/',
  referrer text,
  user_agent text,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index clicks_created_at_idx on public.clicks (created_at desc);
create index clicks_link_idx on public.clicks (affiliate_link_id);
create index clicks_product_idx on public.clicks (product_id);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'monthly',
  period_start date not null,
  period_end date not null,
  payload jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Helper: admin check (inline in policies)
-- ---------------------------------------------------------------------------

-- ---------------------------------------------------------------------------
-- Public click + redirect (no direct insert on clicks from clients)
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

  insert into public.clicks (affiliate_link_id, product_id, page_path, referrer, user_agent, meta)
  values (v_link_id, v_product_id, coalesce(p_page_path, '/'), p_referrer, p_user_agent, coalesce(p_meta, '{}'::jsonb));
end;
$$;

grant execute on function public.track_click(text, text, text, text, jsonb) to anon, authenticated;

create or replace function public.get_redirect_target(p_link_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_url text;
  v_link_id uuid;
  v_product_id uuid;
begin
  select al.destination_url, al.id, p.id
  into v_url, v_link_id, v_product_id
  from public.affiliate_links al
  left join public.products p on p.primary_affiliate_link_id = al.id
  where al.link_code = p_link_code
  limit 1;

  if v_url is null then
    return null;
  end if;

  return jsonb_build_object(
    'destination_url', v_url,
    'affiliate_link_id', v_link_id,
    'product_id', v_product_id
  );
end;
$$;

grant execute on function public.get_redirect_target(text) to anon, authenticated;

-- Safe public catalog: no raw affiliate destination URLs exposed to anon.
create or replace function public.list_public_products()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', x.id,
        'slug', x.slug,
        'title', x.title,
        'short_description', x.short_description,
        'description', x.description,
        'price_display', x.price_display,
        'rating', x.rating,
        'review_count', x.review_count,
        'primary_image_url', x.primary_image_url,
        'gallery_urls', to_jsonb(x.gallery_urls),
        'accent_class', x.accent_class,
        'featured', x.featured,
        'affiliate_link_code', x.link_code,
        'category_name', x.category_name,
        'category_slug', x.category_slug
      )
      order by x.sort_order asc, x.title asc
    ),
    '[]'::jsonb
  )
  from (
    select
      p.id, p.slug, p.title, p.short_description, p.description,
      p.price_display, p.rating, p.review_count, p.primary_image_url, p.gallery_urls,
      p.accent_class, p.featured, p.sort_order,
      al.link_code,
      c.name as category_name,
      c.slug as category_slug
    from public.products p
    left join public.affiliate_links al on al.id = p.primary_affiliate_link_id
    left join public.categories c on c.id = p.category_id
    where p.published = true
  ) x;
$$;

grant execute on function public.list_public_products() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Dashboard stats (admin-only; security definer checks role)
-- ---------------------------------------------------------------------------
create or replace function public.dashboard_stats()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  is_admin boolean;
  total_clicks bigint;
  clicks_7d bigint;
  clicks_30d bigint;
  est_monthly numeric;
begin
  select exists (
    select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin'
  ) into is_admin;

  if not is_admin then
    raise exception 'forbidden';
  end if;

  select count(*) into total_clicks from public.clicks;
  select count(*) into clicks_7d from public.clicks where created_at >= now() - interval '7 days';
  select count(*) into clicks_30d from public.clicks where created_at >= now() - interval '30 days';

  -- Manual estimate: sum(price * commission% * estimated monthly sales) across products
  select coalesce(sum(
    coalesce(price_numeric, 0) * (coalesce(commission_percent, 0) / 100.0) * coalesce(estimated_monthly_sales, 0)
  ), 0) into est_monthly from public.products;

  return jsonb_build_object(
    'total_clicks', total_clicks,
    'clicks_7d', clicks_7d,
    'clicks_30d', clicks_30d,
    'estimated_monthly_commission', est_monthly,
    'published_products', (select count(*) from public.products where published = true),
    'draft_posts', (select count(*) from public.blog_posts where status = 'draft'),
    'published_posts', (select count(*) from public.blog_posts where status = 'published')
  );
end;
$$;

grant execute on function public.dashboard_stats() to authenticated;

create or replace function public.dashboard_clicks_daily(p_days int default 30)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  is_admin boolean;
begin
  select exists (
    select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin'
  ) into is_admin;
  if not is_admin then raise exception 'forbidden'; end if;

  return coalesce(
    (
      select jsonb_agg(jsonb_build_object('day', d.day, 'clicks', d.cnt) order by d.day)
      from (
        select date_trunc('day', c.created_at)::date as day, count(*)::int as cnt
        from public.clicks c
        where c.created_at >= now() - (p_days || ' days')::interval
        group by 1
        order by 1
      ) d
    ),
    '[]'::jsonb
  );
end;
$$;

grant execute on function public.dashboard_clicks_daily(int) to authenticated;

create or replace function public.dashboard_top_products(p_limit int default 8)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  is_admin boolean;
begin
  select exists (
    select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin'
  ) into is_admin;
  if not is_admin then raise exception 'forbidden'; end if;

  return coalesce(
    (
      select jsonb_agg(jsonb_build_object(
        'product_id', x.product_id,
        'title', x.title,
        'clicks', x.clicks
      ))
      from (
        select p.id as product_id, p.title, count(c.id) as clicks
        from public.products p
        left join public.clicks c on c.product_id = p.id
        group by p.id, p.title
        order by clicks desc
        limit p_limit
      ) x
    ),
    '[]'::jsonb
  );
end;
$$;

grant execute on function public.dashboard_top_products(int) to authenticated;

create or replace function public.dashboard_top_pages(p_limit int default 8)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  is_admin boolean;
begin
  select exists (
    select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin'
  ) into is_admin;
  if not is_admin then raise exception 'forbidden'; end if;

  return coalesce(
    (
      select jsonb_agg(jsonb_build_object('page_path', x.page_path, 'clicks', x.clicks))
      from (
        select c.page_path, count(*)::int as clicks
        from public.clicks c
        group by c.page_path
        order by clicks desc
        limit p_limit
      ) x
    ),
    '[]'::jsonb
  );
end;
$$;

grant execute on function public.dashboard_top_pages(int) to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.tags enable row level security;
alter table public.affiliate_links enable row level security;
alter table public.products enable row level security;
alter table public.product_tags enable row level security;
alter table public.blog_posts enable row level security;
alter table public.blog_post_categories enable row level security;
alter table public.blog_post_tags enable row level security;
alter table public.seo_metadata enable row level security;
alter table public.media enable row level security;
alter table public.clicks enable row level security;
alter table public.reports enable row level security;

-- Profiles: users read/update self
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

-- Admin full access policies
create policy "admin_profiles_all" on public.profiles for all using (
  exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin')
);

create policy "admin_categories_all" on public.categories for all using (
  exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin')
);

create policy "admin_tags_all" on public.tags for all using (
  exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin')
);

create policy "admin_affiliate_links_all" on public.affiliate_links for all using (
  exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin')
);

create policy "public_categories_read" on public.categories for select using (true);

create policy "public_tags_read" on public.tags for select using (true);

create policy "public_products_read_published" on public.products for select using (published = true);

create policy "admin_products_all" on public.products for all using (
  exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin')
);

create policy "admin_product_tags_all" on public.product_tags for all using (
  exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin')
);

create policy "public_product_tags_read" on public.product_tags for select using (
  exists (select 1 from public.products p where p.id = product_id and p.published = true)
);

create policy "public_blog_published" on public.blog_posts for select using (status = 'published');

create policy "admin_blog_all" on public.blog_posts for all using (
  exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin')
);

create policy "public_blog_post_categories_read" on public.blog_post_categories for select using (
  exists (select 1 from public.blog_posts b where b.id = post_id and b.status = 'published')
);

create policy "admin_blog_post_categories_all" on public.blog_post_categories for all using (
  exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin')
);

create policy "public_blog_post_tags_read" on public.blog_post_tags for select using (
  exists (select 1 from public.blog_posts b where b.id = post_id and b.status = 'published')
);

create policy "admin_blog_post_tags_all" on public.blog_post_tags for all using (
  exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin')
);

create policy "admin_seo_all" on public.seo_metadata for all using (
  exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin')
);

create policy "public_seo_read" on public.seo_metadata for select using (true);

create policy "admin_media_all" on public.media for all using (
  exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin')
);

-- Clicks: no direct client access (use track_click RPC)
create policy "admin_clicks_select" on public.clicks for select using (
  exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin')
);

create policy "admin_reports_all" on public.reports for all using (
  exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin')
);

-- ---------------------------------------------------------------------------
-- Storage bucket: media
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

create policy "media_public_read"
on storage.objects for select
using (bucket_id = 'media');

create policy "media_admin_write"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'media'
  and exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin')
);

create policy "media_admin_update"
on storage.objects for update to authenticated
using (
  bucket_id = 'media'
  and exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin')
);

create policy "media_admin_delete"
on storage.objects for delete to authenticated
using (
  bucket_id = 'media'
  and exists (select 1 from public.profiles pr where pr.id = auth.uid() and pr.role = 'admin')
);
