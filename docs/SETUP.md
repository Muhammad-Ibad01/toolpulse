# ToolPulse — Backend, Admin & Supabase setup

This project is a **Vite + React** marketing site with an **admin dashboard** backed by **Supabase** (PostgreSQL, Auth, Storage, Edge Functions). Everything listed here uses **free tiers** where possible.

## 1. Terminal commands

```bash
cd saas-stop
npm install
npm run dev          # local dev (http://localhost:5173)
npm run build        # production bundle → dist/
npm run preview      # preview dist locally
npm run lint
```

## 2. Supabase project

1. Create a project at [https://supabase.com](https://supabase.com).
2. In **Project Settings → API**, copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public** key → `VITE_SUPABASE_ANON_KEY`
3. Create `.env` in the repo root (see `.env.example`):

```env
VITE_SUPABASE_URL=https://YOUR_REF.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_PUBLIC_SITE_URL=http://localhost:5173
# Optional analytics (public IDs only):
# VITE_GA_MEASUREMENT_ID=G-XXXXXXXX
# VITE_CLARITY_PROJECT_ID=xxxxxxxxxx
```

## 3. Database migration

**Option A — SQL Editor (beginner-friendly)**

1. Open **SQL Editor** in Supabase.
2. Paste the full contents of `supabase/migrations/20260511000000_init_affiliate_admin.sql`.
3. Run once.

**Option B — Supabase CLI**

```bash
npx supabase login
npx supabase link --project-ref YOUR_REF
npx supabase db push
```

## 4. Auth & first admin

1. In Supabase: **Authentication → Providers** → enable **Email** (password).
2. **Authentication → Users** → **Add user** (your email + password).
3. In **SQL Editor**, promote that user (replace UUID with your `auth.users.id`):

```sql
update public.profiles
set role = 'admin'
where id = 'PASTE-YOUR-USER-UUID-HERE';
```

4. Sign in at `http://localhost:5173/admin/login`.

## 5. Optional seed data

Run `supabase/seed.sql` in the SQL Editor after migration (creates demo categories, links, products).

## 6. Affiliate click flow

1. Create an **affiliate link** in **Admin → Affiliate links** (get a `link_code`).
2. Attach it to a **product** (primary affiliate link).
3. Publish the product. The public **Featured** section loads via `list_public_products()` and CTAs use `/go/<link_code>`.
4. Visiting `/go/<code>` calls `track_click` + redirects to the real URL (no destination URL exposed to anonymous reads).

## 7. AI agent Edge Function

1. Install CLI and deploy:

```bash
npx supabase functions deploy agent-api --no-verify-jwt
```

2. In **Edge Functions → Secrets**, set:

- `AGENT_API_SECRET` — long random string; send as header `x-agent-key`.
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are usually injected automatically; confirm in Supabase docs for your CLI version.

3. See **Admin → Automation API** for example `curl` bodies (`upsert_product`, `import_products_json`, etc.).

## 8. Netlify (frontend)

1. Connect the Git repo to Netlify.
2. **Build command:** `npm run build`  
   **Publish directory:** `dist`
3. Add the same environment variables as in `.env` under **Site settings → Environment variables**.
4. Deploy. Update `VITE_PUBLIC_SITE_URL` and canonical URLs in SEO metadata to your production domain.

## 9. GitHub

Create a repository, push this project, then connect it to Netlify or Vercel. Never commit `.env`; use `.env.example` as the template.

## 10. Google Analytics & Microsoft Clarity

Set `VITE_GA_MEASUREMENT_ID` and/or `VITE_CLARITY_PROJECT_ID`. `AnalyticsScripts` injects the tags when those vars exist.

## 11. Sitemap & schema (next steps)

- Add a static `public/sitemap.xml` or generate one from `products` / `blog_posts` via a small script or Edge Function.
- Store JSON-LD in `seo_metadata.json_ld` and render it on public pages when you add a blog route to the SPA.

## 12. Mobile app readiness

The same Supabase tables and Row Level Security policies can be consumed from **React Native / Expo** using `@supabase/supabase-js` with the **anon** key and user session; reserve **service role** keys for trusted servers and Edge Functions only.
