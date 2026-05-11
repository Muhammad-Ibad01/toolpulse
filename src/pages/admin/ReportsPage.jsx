import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { supabase } from '../../lib/supabaseClient'
import { useAuthStore } from '../../store/authStore'

export default function ReportsPage() {
  const user = useAuthStore((s) => s.session?.user)
  const [rows, setRows] = useState([])
  const [msg, setMsg] = useState('')

  async function load() {
    const { data, error } = await supabase
      .from('reports')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)
    if (error) setMsg(error.message)
    else setRows(data ?? [])
  }

  useEffect(() => {
    load()
  }, [])

  async function generateSnapshot() {
    setMsg('')
    const { data: stats, error } = await supabase.rpc('dashboard_stats')
    if (error) {
      setMsg(error.message)
      return
    }
    const start = new Date()
    start.setDate(1)
    const end = new Date()
    const { error: insErr } = await supabase.from('reports').insert({
      kind: 'monthly',
      period_start: format(start, 'yyyy-MM-dd'),
      period_end: format(end, 'yyyy-MM-dd'),
      payload: stats,
      created_by: user?.id ?? null,
    })
    if (insErr) setMsg(insErr.message)
    else await load()
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Reports</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Stored snapshots of <code className="text-xs">dashboard_stats()</code> JSON.
          </p>
        </div>
        <button
          type="button"
          onClick={generateSnapshot}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Save snapshot now
        </button>
      </div>
      {msg ? (
        <p className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-2 text-sm text-rose-700 dark:text-rose-200">
          {msg}
        </p>
      ) : null}
      <ul className="space-y-3">
        {rows.map((r) => (
          <li
            key={r.id}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 text-sm dark:border-white/10 dark:bg-slate-900/80"
          >
            <div className="flex flex-wrap justify-between gap-2">
              <span className="font-medium text-slate-900 dark:text-white">
                {r.kind} · {r.period_start} → {r.period_end}
              </span>
              <span className="text-xs text-slate-500">
                {r.created_at ? format(new Date(r.created_at), 'PPpp') : ''}
              </span>
            </div>
            <pre className="mt-2 max-h-40 overflow-auto rounded-lg bg-slate-950 p-3 text-xs text-slate-300">
              {JSON.stringify(r.payload, null, 2)}
            </pre>
          </li>
        ))}
      </ul>
    </div>
  )
}
