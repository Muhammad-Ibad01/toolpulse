-- Optional demo data (run in SQL Editor after migration + creating an admin user).
-- Promote your user: update public.profiles set role = 'admin' where id = 'YOUR_AUTH_USER_UUID';

insert into public.categories (id, name, slug, description, sort_order)
values
  ('a0000000-0000-4000-8000-000000000001', 'Workspace AI', 'workspace-ai', 'Docs-first AI assistants', 10),
  ('a0000000-0000-4000-8000-000000000002', 'Marketing AI', 'marketing-ai', 'Campaign & copy tools', 20)
on conflict (slug) do update set name = excluded.name;

insert into public.affiliate_links (id, label, destination_url, link_code, utm_source, utm_medium)
values
  (
    'b0000000-0000-4000-8000-000000000010',
    'Notion AI (demo)',
    'https://www.notion.so/product/ai?utm_source=toolpulse',
    'notion-ai-demo',
    'toolpulse',
    'affiliate'
  ),
  (
    'b0000000-0000-4000-8000-000000000011',
    'Jasper (demo)',
    'https://www.jasper.ai?utm_source=toolpulse',
    'jasper-demo',
    'toolpulse',
    'affiliate'
  )
on conflict (link_code) do nothing;

insert into public.products (
  id, slug, title, short_description, description, price_display, price_numeric,
  rating, review_count, primary_image_url, accent_class, featured, published,
  commission_percent, estimated_monthly_sales, category_id, primary_affiliate_link_id, sort_order
)
values
  (
    'c0000000-0000-4000-8000-000000000020',
    'notion-ai',
    'Notion AI',
    'Inline AI inside your wiki.',
    'Draft, summarize, and translate where your team already works.',
    '$10 / user / mo',
    10,
    4.8,
    18420,
    'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=800&q=80&auto=format&fit=crop',
    'from-violet-500/20 to-fuchsia-500/10',
    true,
    true,
    20,
    12,
    'a0000000-0000-4000-8000-000000000001',
    'b0000000-0000-4000-8000-000000000010',
    1
  ),
  (
    'c0000000-0000-4000-8000-000000000021',
    'jasper',
    'Jasper',
    'Brand-aware marketing AI.',
    'Campaigns, SEO content, and ads with enterprise guardrails.',
    'From $49 / mo',
    49,
    4.7,
    9620,
    'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80&auto=format&fit=crop',
    'from-amber-500/20 to-orange-500/10',
    true,
    true,
    18,
    6,
    'a0000000-0000-4000-8000-000000000002',
    'b0000000-0000-4000-8000-000000000011',
    2
  )
on conflict (slug) do update set
  title = excluded.title,
  updated_at = now();

insert into public.seo_metadata (entity_type, entity_id, meta_title, meta_description, keywords, canonical_url)
values
  (
    'site',
    '00000000-0000-0000-0000-000000000001',
    'ToolPulse — Curated AI & SaaS picks',
    'Independent reviews and comparisons for AI tools and productivity software.',
    array['AI tools', 'SaaS reviews', 'affiliate'],
    'https://YOUR_SITE.netlify.app/'
  )
on conflict (entity_type, entity_id) do update set
  meta_title = excluded.meta_title,
  meta_description = excluded.meta_description,
  updated_at = now();
