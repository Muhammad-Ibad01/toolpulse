import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts'
import { LineChart, MousePointerClick, TrendingUp, Wallet } from 'lucide-react'
import AnalyticsCard from '../../components/analytics/AnalyticsCard'
import ChartWrapper from '../../components/analytics/ChartWrapper'
import { Table, TBody, Td, Th, THead, Tr } from '../../components/ui/Table'
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient'
import {
  fetchAffiliateDefaults,
  fetchClickBasedEarnings,
  fetchClicksDaily,
  fetchRecentClicks,
} from '../../services/analyticsService'
import { formatMoney } from '../../utils/commissionCalculator'

export default function AnalyticsPage() {
  const [series, setSeries] = useState([])
  const [clicks, setClicks] = useState([])
  const [earnings, setEarnings] = useState(null)
  const [defaults, setDefaults] = useState(null)
  const [err, setErr] = useState('')

  const load = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setErr('Supabase is not configured.')
      return
    }
    setErr('')
    const [d, raw, est, def] = await Promise.all([
      fetchClicksDaily(14),
      fetchRecentClicks(80),
      fetchClickBasedEarnings(30),
      fetchAffiliateDefaults(),
    ])
    const errMsg = d.error?.message || raw.error?.message || ''
    if (errMsg) setErr(errMsg)
    if (est.error) {
      console.warn('[Analytics]', est.error.message)
    }
    if (def.error) console.warn('[Analytics defaults]', def.error.message)

    setSeries(Array.isArray(d.data) ? d.data : [])
    setClicks(raw.data ?? [])
    setEarnings(est.error ? null : est.data ?? null)
    setDefaults(def.data ?? null)
  }, [])

  useEffect(() => {
    let c = false
    ;(async () => {
      await load()
      if (c) return
    })()
    return () => {
      c = true
    }
  }, [load])

  const convPct = defaults?.conversion_rate != null ? Number(defaults.conversion_rate) * 100 : null

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Analytics</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            First-party clicks, funnel assumptions, and estimated affiliate impact.
          </p>
        </div>
        <Link
          to="/admin/settings"
          className="shrink-0 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-300"
        >
          Edit conversion rate →
        </Link>
      </div>

      {err ? (
        <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
          {err}
        </p>
      ) : null}

      {earnings ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <AnalyticsCard
            title="Est. earnings (30d)"
            value={formatMoney(earnings.estimated_earnings_period ?? 0)}
            sub={`${earnings.period_clicks ?? 0} clicks in window · conv. ${((earnings.conversion_rate ?? 0) * 100).toFixed(2)}%`}
            icon={Wallet}
          />
          <AnalyticsCard
            title="Est. earnings (this month)"
            value={formatMoney(earnings.estimated_earnings_month ?? 0)}
            sub={`${earnings.monthly_clicks ?? 0} clicks MTD`}
            icon={TrendingUp}
          />
          <AnalyticsCard
            title="Est. earnings (today UTC)"
            value={formatMoney(earnings.estimated_earnings_today ?? 0)}
            sub={`${earnings.daily_clicks ?? 0} clicks today`}
            icon={LineChart}
          />
          <AnalyticsCard
            title="Active model"
            value={convPct != null ? `${convPct.toFixed(2)}%` : '—'}
            sub="Assumed order rate from outbound clicks"
            icon={MousePointerClick}
          />
        </div>
      ) : (
        <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
          Click-based earnings require migration <code className="text-xs">20260511120000_settings_click_throttle_earnings</code>.
          Charts below still work from existing RPCs.
        </p>
      )}

      <ChartWrapper title="14-day clicks" description="Daily outbound affiliate clicks recorded in Supabase.">
        <BarChart data={series}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-white/10" />
          <XAxis dataKey="day" tick={{ fontSize: 10 }} stroke="#94a3b8" />
          <YAxis allowDecimals={false} tick={{ fontSize: 10 }} stroke="#94a3b8" />
          <Tooltip />
          <Bar dataKey="clicks" fill="#6366f1" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ChartWrapper>

      {earnings && Array.isArray(earnings.by_product) && earnings.by_product.length > 0 ? (
        <div>
          <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
            Per-product estimates (30d)
          </h2>
          <Table>
            <THead>
              <Tr>
                <Th>Product</Th>
                <Th className="text-right">Clicks</Th>
                <Th className="text-right">Est. earnings</Th>
              </Tr>
            </THead>
            <TBody>
              {earnings.by_product.map((row) => (
                <Tr key={row.product_id}>
                  <Td className="font-medium text-slate-900 dark:text-white">{row.title}</Td>
                  <Td className="text-right tabular-nums">{row.clicks}</Td>
                  <Td className="text-right tabular-nums">{formatMoney(row.estimated_earnings ?? 0)}</Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </div>
      ) : null}

      <div>
        <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">Recent clicks</h2>
        <Table>
          <THead>
            <Tr>
              <Th>When</Th>
              <Th>Product</Th>
              <Th>Page</Th>
              <Th>Referrer</Th>
            </Tr>
          </THead>
          <TBody>
            {clicks.length === 0 ? (
              <Tr>
                <Td colSpan={4} className="py-8 text-center text-slate-500">
                  No clicks yet.
                </Td>
              </Tr>
            ) : (
              clicks.map((r) => (
                <Tr key={r.id}>
                  <Td className="whitespace-nowrap text-xs text-slate-500">
                    {new Date(r.created_at).toLocaleString()}
                  </Td>
                  <Td className="font-mono text-xs">{r.product_id ?? '—'}</Td>
                  <Td className="max-w-[160px] truncate font-mono text-xs">{r.page_path}</Td>
                  <Td className="max-w-[200px] truncate text-xs text-slate-500">{r.referrer ?? '—'}</Td>
                </Tr>
              ))
            )}
          </TBody>
        </Table>
      </div>
    </div>
  )
}
