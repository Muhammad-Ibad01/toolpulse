import { useEffect, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { supabase } from '../../lib/supabaseClient'

export default function AnalyticsPage() {
  const [series, setSeries] = useState([])
  const [clicks, setClicks] = useState([])

  useEffect(() => {
    let c = false
    ;(async () => {
      const [d, raw] = await Promise.all([
        supabase.rpc('dashboard_clicks_daily', { p_days: 14 }),
        supabase
          .from('clicks')
          .select('id, created_at, page_path, referrer, affiliate_link_id, product_id')
          .order('created_at', { ascending: false })
          .limit(80),
      ])
      if (c) return
      setSeries(Array.isArray(d.data) ? d.data : [])
      setClicks(raw.data ?? [])
    })()
    return () => {
      c = true
    }
  }, [])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Analytics</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          First-party click data from Supabase + GA/Clarity on the public site.
        </p>
      </div>
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/10 dark:bg-slate-900/80">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">14-day clicks</h2>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={series}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-white/10" />
              <XAxis dataKey="day" tick={{ fontSize: 10 }} stroke="#94a3b8" />
              <YAxis allowDecimals={false} tick={{ fontSize: 10 }} stroke="#94a3b8" />
              <Tooltip />
              <Bar dataKey="clicks" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-white/10 dark:bg-slate-900/80">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">When</th>
              <th className="px-4 py-3">Product id</th>
              <th className="px-4 py-3">Link id</th>
              <th className="px-4 py-3">Page</th>
              <th className="px-4 py-3">Referrer</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/10">
            {clicks.map((r) => (
              <tr key={r.id} className="text-slate-700 dark:text-slate-200">
                <td className="whitespace-nowrap px-4 py-2 text-xs text-slate-500">
                  {new Date(r.created_at).toLocaleString()}
                </td>
                <td className="px-4 py-2 font-mono text-xs">{r.product_id ?? '—'}</td>
                <td className="px-4 py-2 font-mono text-xs">{r.affiliate_link_id ?? '—'}</td>
                <td className="max-w-[140px] truncate px-4 py-2 font-mono text-xs">{r.page_path}</td>
                <td className="max-w-[160px] truncate px-4 py-2 text-xs text-slate-500">
                  {r.referrer ?? '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
