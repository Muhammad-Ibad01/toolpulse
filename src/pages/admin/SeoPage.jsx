import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'

export default function SeoPage() {
  const [rows, setRows] = useState([])
  const [sel, setSel] = useState(null)
  const [form, setForm] = useState({})
  const [msg, setMsg] = useState('')

  async function load() {
    const { data, error } = await supabase.from('seo_metadata').select('*').order('updated_at', { ascending: false })
    if (error) setMsg(error.message)
    else setRows(data ?? [])
  }

  useEffect(() => {
    load()
  }, [])

  function open(r) {
    setSel(r.id)
    setForm({
      ...r,
      keywords: (r.keywords || []).join(', '),
    })
  }

  async function save() {
    if (!sel) return
    const kw = String(form.keywords || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const { error } = await supabase
      .from('seo_metadata')
      .update({
        meta_title: form.meta_title,
        meta_description: form.meta_description,
        keywords: kw,
        og_image_url: form.og_image_url,
        canonical_url: form.canonical_url,
      })
      .eq('id', sel)
    if (error) setMsg(error.message)
    else {
      setSel(null)
      await load()
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">SEO metadata</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Meta tags, Open Graph, canonical, and optional JSON-LD blobs per entity.
        </p>
      </div>
      {msg ? (
        <p className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-2 text-sm text-rose-700 dark:text-rose-200">
          {msg}
        </p>
      ) : null}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-white/10 dark:bg-slate-900/80">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Entity</th>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3"> </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/10">
            {rows.map((r) => (
              <tr key={r.id} className="text-slate-700 dark:text-slate-200">
                <td className="px-4 py-3">{r.entity_type}</td>
                <td className="px-4 py-3 font-mono text-xs">{r.entity_id ?? '—'}</td>
                <td className="max-w-xs truncate px-4 py-3">{r.meta_title}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => open(r)}
                    className="text-indigo-600 hover:underline dark:text-indigo-300"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {sel ? (
        <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-white/10 dark:bg-slate-900/80">
          <h2 className="text-sm font-semibold">Edit row</h2>
          <label className="block text-sm">
            Meta title
            <input
              value={form.meta_title ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, meta_title: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-slate-950 dark:text-white"
            />
          </label>
          <label className="block text-sm">
            Meta description
            <textarea
              rows={3}
              value={form.meta_description ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, meta_description: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-slate-950 dark:text-white"
            />
          </label>
          <label className="block text-sm">
            Keywords (comma-separated)
            <input
              value={form.keywords ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, keywords: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-slate-950 dark:text-white"
            />
          </label>
          <label className="block text-sm">
            Canonical URL
            <input
              value={form.canonical_url ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, canonical_url: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-slate-950 dark:text-white"
            />
          </label>
          <label className="block text-sm">
            OG image URL
            <input
              value={form.og_image_url ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, og_image_url: e.target.value }))}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-slate-950 dark:text-white"
            />
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={save}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setSel(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm dark:border-white/10"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
