import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import { toSlug } from '../../utils/slug'
import { isUuid } from '../../utils/uuid'
import { estimateEarnings, formatMoney } from '../../utils/commissionCalculator'

const empty = {
  slug: '',
  title: '',
  short_description: '',
  description: '',
  price_display: '',
  price_numeric: 0,
  currency: 'USD',
  discount_info: '',
  rating: 0,
  review_count: 0,
  primary_image_url: '',
  gallery_urls: '',
  accent_class: 'from-indigo-500/20 to-blue-500/10',
  featured: false,
  published: false,
  commission_percent: 20,
  estimated_monthly_sales: 0,
  sort_order: 0,
  category_id: '',
  primary_affiliate_link_id: '',
  meta_title: '',
  meta_description: '',
  keywords: '',
  canonical_url: '',
  og_image_url: '',
}

export default function ProductEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isNew = id === 'new'
  const [form, setForm] = useState(empty)
  const [categories, setCategories] = useState([])
  const [links, setLinks] = useState([])
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  const preview = useMemo(
    () =>
      estimateEarnings({
        priceNumeric: form.price_numeric,
        commissionPercent: form.commission_percent,
        estimatedSales: form.estimated_monthly_sales,
      }),
    [form.price_numeric, form.commission_percent, form.estimated_monthly_sales],
  )

  useEffect(() => {
    let cancelled = false
    async function boot() {
      const [c, l] = await Promise.all([
        supabase.from('categories').select('id, name').order('sort_order'),
        supabase.from('affiliate_links').select('id, label, link_code').order('label'),
      ])
      if (cancelled) return
      setCategories(c.data ?? [])
      setLinks(l.data ?? [])
    }
    boot()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (isNew || !id || !isUuid(id)) return
    let cancelled = false
    async function load() {
      const { data: p, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .maybeSingle()
      if (cancelled) return
      if (error || !p) {
        setMsg(error?.message ?? 'Not found')
        return
      }
      const { data: seo } = await supabase
        .from('seo_metadata')
        .select('*')
        .eq('entity_type', 'product')
        .eq('entity_id', id)
        .maybeSingle()
      setForm({
        ...empty,
        ...p,
        gallery_urls: (p.gallery_urls || []).join(', '),
        category_id: p.category_id ?? '',
        primary_affiliate_link_id: p.primary_affiliate_link_id ?? '',
        meta_title: seo?.meta_title ?? '',
        meta_description: seo?.meta_description ?? '',
        keywords: (seo?.keywords || []).join(', '),
        canonical_url: seo?.canonical_url ?? '',
        og_image_url: seo?.og_image_url ?? '',
      })
    }
    load()
    return () => {
      cancelled = true
    }
  }, [id, isNew])

  if (!id || (!isNew && !isUuid(id))) {
    return <Navigate to="/admin/products" replace />
  }

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }))
  }

  async function save() {
    setSaving(true)
    setMsg('')
    const gallery = form.gallery_urls
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const row = {
      slug: form.slug.trim() || toSlug(form.title),
      title: form.title.trim(),
      short_description: form.short_description || null,
      description: form.description || null,
      price_display: form.price_display || null,
      price_numeric: Number(form.price_numeric) || 0,
      currency: form.currency || 'USD',
      discount_info: form.discount_info || null,
      rating: Number(form.rating) || 0,
      review_count: parseInt(form.review_count, 10) || 0,
      primary_image_url: form.primary_image_url || null,
      gallery_urls: gallery,
      accent_class: form.accent_class || 'from-indigo-500/20 to-blue-500/10',
      featured: !!form.featured,
      published: !!form.published,
      commission_percent: Number(form.commission_percent) || 0,
      estimated_monthly_sales: parseInt(form.estimated_monthly_sales, 10) || 0,
      sort_order: parseInt(form.sort_order, 10) || 0,
      category_id: form.category_id || null,
      primary_affiliate_link_id: form.primary_affiliate_link_id || null,
    }

    let pid = id
    if (isNew) {
      const { data, error } = await supabase.from('products').insert(row).select('id').single()
      if (error) {
        setMsg(error.message)
        setSaving(false)
        return
      }
      pid = data.id
    } else {
      const { error } = await supabase.from('products').update(row).eq('id', id)
      if (error) {
        setMsg(error.message)
        setSaving(false)
        return
      }
    }

    const kw = form.keywords
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const seoRow = {
      entity_type: 'product',
      entity_id: pid,
      meta_title: form.meta_title || null,
      meta_description: form.meta_description || null,
      keywords: kw,
      canonical_url: form.canonical_url || null,
      og_image_url: form.og_image_url || null,
    }
    const { error: seoErr } = await supabase.from('seo_metadata').upsert(seoRow, {
      onConflict: 'entity_type,entity_id',
    })
    if (seoErr) setMsg(seoErr.message)
    setSaving(false)
    if (isNew) navigate(`/admin/products/${pid}`, { replace: true })
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
            {isNew ? 'New product' : 'Edit product'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Manual fields + SEO row. Public CTAs use{' '}
            <code className="rounded bg-slate-200 px-1 text-xs dark:bg-white/10">/go/&lt;link_code&gt;</code>
            .
          </p>
        </div>
        <Link
          to="/admin/products"
          className="text-sm text-indigo-600 hover:underline dark:text-indigo-300"
        >
          ← Back
        </Link>
      </div>

      {msg ? (
        <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-200">
          {msg}
        </p>
      ) : null}

      <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/80">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Core</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" value={form.title} onChange={(v) => set('title', v)} />
          <Field
            label="Slug"
            value={form.slug}
            onChange={(v) => set('slug', v)}
            hint="Leave blank to auto-slug from title on save"
          />
        </div>
        <Field
          label="Short description"
          value={form.short_description}
          onChange={(v) => set('short_description', v)}
        />
        <Field
          label="Long description"
          value={form.description}
          onChange={(v) => set('description', v)}
          multiline
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Price display" value={form.price_display} onChange={(v) => set('price_display', v)} />
          <Field
            label="Price numeric (for estimates)"
            type="number"
            value={form.price_numeric}
            onChange={(v) => set('price_numeric', v)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Currency" value={form.currency} onChange={(v) => set('currency', v)} />
          <Field label="Rating" type="number" value={form.rating} onChange={(v) => set('rating', v)} />
          <Field
            label="Review count"
            type="number"
            value={form.review_count}
            onChange={(v) => set('review_count', v)}
          />
        </div>
        <Field
          label="Primary image URL"
          value={form.primary_image_url}
          onChange={(v) => set('primary_image_url', v)}
        />
        <Field
          label="Gallery URLs (comma-separated)"
          value={form.gallery_urls}
          onChange={(v) => set('gallery_urls', v)}
        />
        <Field
          label="Accent (Tailwind gradient classes)"
          value={form.accent_class}
          onChange={(v) => set('accent_class', v)}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Category"
            value={form.category_id}
            onChange={(v) => set('category_id', v)}
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
          />
          <SelectField
            label="Primary affiliate link"
            value={form.primary_affiliate_link_id}
            onChange={(v) => set('primary_affiliate_link_id', v)}
            options={links.map((l) => ({
              value: l.id,
              label: `${l.label} (${l.link_code})`,
            }))}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Commission %"
            type="number"
            value={form.commission_percent}
            onChange={(v) => set('commission_percent', v)}
          />
          <Field
            label="Est. monthly sales (manual)"
            type="number"
            value={form.estimated_monthly_sales}
            onChange={(v) => set('estimated_monthly_sales', v)}
          />
        </div>
        <p className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700 dark:bg-white/5 dark:text-slate-200">
          Estimated monthly earnings from your inputs:{' '}
          <strong>{formatMoney(preview)}</strong>
        </p>
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => set('featured', e.target.checked)}
            />
            Featured
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => set('published', e.target.checked)}
            />
            Published
          </label>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/80">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">SEO (seo_metadata)</h2>
        <Field label="Meta title" value={form.meta_title} onChange={(v) => set('meta_title', v)} />
        <Field
          label="Meta description"
          value={form.meta_description}
          onChange={(v) => set('meta_description', v)}
          multiline
        />
        <Field
          label="Keywords (comma-separated)"
          value={form.keywords}
          onChange={(v) => set('keywords', v)}
        />
        <Field label="Canonical URL" value={form.canonical_url} onChange={(v) => set('canonical_url', v)} />
        <Field label="OG image URL" value={form.og_image_url} onChange={(v) => set('og_image_url', v)} />
      </section>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={save}
          disabled={saving || !form.title.trim()}
          className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, type = 'text', multiline, hint }) {
  const common =
    'mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-white/10 dark:bg-slate-950 dark:text-white'
  return (
    <label className="block text-sm">
      <span className="font-medium text-slate-700 dark:text-slate-300">{label}</span>
      {multiline ? (
        <textarea rows={4} className={common} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input
          type={type}
          className={common}
          value={type === 'number' ? (Number.isFinite(Number(value)) ? String(value) : '') : value}
          onChange={(e) => {
            if (type === 'number') {
              const raw = e.target.value
              if (raw === '') onChange(0)
              else onChange(parseFloat(raw) || 0)
            } else onChange(e.target.value)
          }}
        />
      )}
      {hint ? <span className="mt-1 block text-xs text-slate-500">{hint}</span> : null}
    </label>
  )
}

function SelectField({ label, value, onChange, options }) {
  return (
    <label className="block text-sm">
      <span className="font-medium text-slate-700 dark:text-slate-300">{label}</span>
      <select
        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-white/10 dark:bg-slate-950 dark:text-white"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">—</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}
