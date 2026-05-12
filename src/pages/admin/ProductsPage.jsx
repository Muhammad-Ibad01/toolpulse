import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Papa from 'papaparse'
import { Pencil, Plus, Trash2, Upload } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { estimateEarnings, formatMoney } from '../../utils/commissionCalculator'

export default function ProductsPage() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')
  const fileRef = useRef(null)

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('products')
      .select(
        `
        id, slug, title, published, featured, price_numeric, commission_percent, estimated_monthly_sales,
        categories (name),
        affiliate_links!products_primary_affiliate_link_id_fkey (link_code)
      `,
      )
      .order('sort_order', { ascending: true })
    if (error) setMsg(error.message)
    else setRows(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function removeRow(id) {
    if (!confirm('Delete this product?')) return
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) setMsg(error.message)
    else await load()
  }

  async function onCsv(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setMsg('')
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async ({ data }) => {
        const mapped = data
          .map((r) => ({
            slug: String(r.slug || '').trim(),
            title: String(r.title || '').trim(),
            short_description: r.short_description || null,
            description: r.description || null,
            price_display: r.price_display || null,
            price_numeric: r.price_numeric ? Number(r.price_numeric) : 0,
            rating: r.rating ? Number(r.rating) : 0,
            review_count: r.review_count ? parseInt(r.review_count, 10) : 0,
            primary_image_url: r.primary_image_url || null,
            accent_class: r.accent_class || 'from-indigo-500/20 to-blue-500/10',
            featured: r.featured === 'true' || r.featured === true,
            published: r.published === 'true' || r.published === true,
            commission_percent: r.commission_percent ? Number(r.commission_percent) : 20,
            estimated_monthly_sales: r.estimated_monthly_sales
              ? parseInt(r.estimated_monthly_sales, 10)
              : 0,
          }))
          .filter((r) => r.slug && r.title)
        if (!mapped.length) {
          setMsg('No valid rows (need slug + title).')
          return
        }
        const { error } = await supabase.from('products').upsert(mapped, {
          onConflict: 'slug',
        })
        if (error) setMsg(error.message)
        else {
          setMsg(`Imported ${mapped.length} rows.`)
          await load()
        }
        e.target.value = ''
      },
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
            Products
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            CRUD, CSV import (slug, title, …), and estimated earnings from your
            inputs.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={onCsv}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-sm dark:border-white/10 dark:bg-slate-900 dark:text-slate-100"
          >
            <Upload className="h-4 w-4" />
            CSV import
          </button>
          <Link
            to="/admin/products/new"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            Add product
          </Link>
        </div>
      </div>

      {msg ? (
        <p className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-800 dark:text-indigo-200">
          {msg}
        </p>
      ) : null}

      <JsonBulkCard onDone={load} />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900/80">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Link code</th>
                <th className="px-4 py-3">Est. earn</th>
                <th className="px-4 py-3">Flags</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/10">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    Loading…
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    No products yet.
                  </td>
                </tr>
              ) : (
                rows.map((r) => {
                  const est = estimateEarnings({
                    priceNumeric: r.price_numeric,
                    commissionPercent: r.commission_percent,
                    estimatedSales: r.estimated_monthly_sales,
                  })
                  const linkCode = r.affiliate_links?.link_code ?? '—'
                  return (
                    <tr key={r.id} className="text-slate-700 dark:text-slate-200">
                      <td className="px-4 py-3">
                        <Link
                          to={`/admin/products/${r.id}`}
                          className="block rounded-lg outline-none ring-indigo-500/0 focus-visible:ring-2"
                        >
                          <div className="font-medium text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-300">
                            {r.title}
                          </div>
                          <div className="text-xs text-slate-500">
                            {r.categories?.name ?? '—'} · {r.slug}
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{linkCode}</td>
                      <td className="px-4 py-3">{formatMoney(est)}</td>
                      <td className="px-4 py-3 text-xs">
                        {r.published ? (
                          <span className="mr-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-emerald-700 dark:text-emerald-300">
                            live
                          </span>
                        ) : (
                          <span className="mr-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-amber-800 dark:text-amber-200">
                            draft
                          </span>
                        )}
                        {r.featured ? (
                          <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-indigo-700 dark:text-indigo-200">
                            featured
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to={`/admin/products/${r.id}`}
                          className="mr-1 inline-flex rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
                          aria-label="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeRow(r.id)}
                          className="inline-flex rounded-lg p-2 text-rose-500 hover:bg-rose-500/10"
                          aria-label="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function JsonBulkCard({ onDone }) {
  const [raw, setRaw] = useState('[\n  { "slug": "demo", "title": "Demo" }\n]')
  const [msg, setMsg] = useState('')

  async function apply() {
    setMsg('')
    try {
      const arr = JSON.parse(raw)
      if (!Array.isArray(arr)) throw new Error('Root must be an array')
      const { error } = await supabase.from('products').upsert(arr, {
        onConflict: 'slug',
      })
      if (error) throw error
      setMsg(`Upserted ${arr.length} products.`)
      await onDone()
    } catch (e) {
      setMsg(e.message)
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/80">
      <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
        JSON bulk upsert
      </h2>
      <p className="mt-1 text-xs text-slate-500">
        Array of product objects (must match table columns / snake_case).
      </p>
      <textarea
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        rows={6}
        className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 dark:border-white/10 dark:bg-slate-950 dark:text-slate-100"
      />
      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          onClick={apply}
          className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white dark:bg-white dark:text-slate-900"
        >
          Run upsert
        </button>
        {msg ? <span className="text-xs text-slate-600 dark:text-slate-400">{msg}</span> : null}
      </div>
    </div>
  )
}
