import { useCallback, useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'

function randomCode() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let s = ''
  for (let i = 0; i < 10; i++) s += chars[Math.floor(Math.random() * chars.length)]
  return s
}

export default function AffiliateLinksPage() {
  const [rows, setRows] = useState([])
  const [form, setForm] = useState({
    label: '',
    destination_url: '',
    link_code: randomCode(),
    utm_source: 'toolpulse',
    utm_medium: 'affiliate',
  })
  const [msg, setMsg] = useState('')

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('affiliate_links')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) setMsg(error.message)
    else setRows(data ?? [])
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function add(e) {
    e.preventDefault()
    const { error } = await supabase.from('affiliate_links').insert({
      label: form.label.trim(),
      destination_url: form.destination_url.trim(),
      link_code: form.link_code.trim() || randomCode(),
      utm_source: form.utm_source || null,
      utm_medium: form.utm_medium || null,
    })
    if (error) setMsg(error.message)
    else {
      setForm({
        label: '',
        destination_url: '',
        link_code: randomCode(),
        utm_source: 'toolpulse',
        utm_medium: 'affiliate',
      })
      await load()
    }
  }

  async function remove(id) {
    if (!confirm('Delete link? Products referencing it must be updated first.')) return
    const { error } = await supabase.from('affiliate_links').delete().eq('id', id)
    if (error) setMsg(error.message)
    else await load()
  }

  const site = import.meta.env.VITE_PUBLIC_SITE_URL || window.location.origin

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Affiliate links</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Each link gets a <code className="text-xs">link_code</code>. Public CTAs route to{' '}
          <code className="text-xs">{site}/go/&lt;code&gt;</code> for click tracking.
        </p>
      </div>
      {msg ? (
        <p className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-2 text-sm text-rose-700 dark:text-rose-200">
          {msg}
        </p>
      ) : null}
      <form
        onSubmit={add}
        className="grid gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/80 md:grid-cols-2"
      >
        <label className="text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-300">Label</span>
          <input
            required
            value={form.label}
            onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
          />
        </label>
        <label className="text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-300">Destination URL</span>
          <input
            required
            type="url"
            value={form.destination_url}
            onChange={(e) => setForm((f) => ({ ...f, destination_url: e.target.value }))}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
          />
        </label>
        <label className="text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-300">Link code</span>
          <input
            value={form.link_code}
            onChange={(e) => setForm((f) => ({ ...f, link_code: e.target.value }))}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
          />
        </label>
        <div className="flex items-end gap-2">
          <button
            type="button"
            className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium dark:border-white/10"
            onClick={() => setForm((f) => ({ ...f, link_code: randomCode() }))}
          >
            Regenerate code
          </button>
          <button
            type="submit"
            className="ml-auto rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Save link
          </button>
        </div>
      </form>
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-white/10 dark:bg-slate-900/80">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Label</th>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Destination</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/10">
            {rows.map((r) => (
              <tr key={r.id} className="text-slate-700 dark:text-slate-200">
                <td className="px-4 py-3 font-medium">{r.label}</td>
                <td className="px-4 py-3 font-mono text-xs">{r.link_code}</td>
                <td className="max-w-xs truncate px-4 py-3 text-xs text-slate-500">{r.destination_url}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => remove(r.id)}
                    className="inline-flex rounded-lg p-2 text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
