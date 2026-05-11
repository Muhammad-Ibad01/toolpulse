import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { MousePointerClick, Package, Sparkles, Wallet } from 'lucide-react'
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient'
import {
  fetchClickBasedEarnings,
  fetchClicksDaily,
  fetchDashboardStats,
  fetchTopPages,
  fetchTopProducts,
} from '../../services/analyticsService'
import { formatMoney } from '../../utils/commissionCalculator'

function StatCard({ title, value, sub, icon: Icon }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/80"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>
          {sub ? (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub}</p>
          ) : null}
        </div>
        <span className="rounded-xl bg-indigo-500/10 p-2 text-indigo-600 dark:text-indigo-300">
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </motion.div>
  )
}

export default function DashboardHome() {
  const [stats, setStats] = useState(null)
  const [series, setSeries] = useState([])
  const [topProducts, setTopProducts] = useState([])
  const [topPages, setTopPages] = useState([])
  const [clickEarnings, setClickEarnings] = useState(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    let cancelled = false
    async function load() {
      setErr('')
      if (!isSupabaseConfigured || !supabase) {
        setErr('Supabase is not configured.')
        return
      }
      const [s, d, tp, pg, ce] = await Promise.all([
        fetchDashboardStats(),
        fetchClicksDaily(30),
        fetchTopProducts(6),
        fetchTopPages(6),
        fetchClickBasedEarnings(30),
      ])
      if (cancelled) return
      if (s.error) setErr(s.error.message)
      setStats(s.data ?? null)
      setSeries(Array.isArray(d.data) ? d.data : [])
      setTopProducts(Array.isArray(tp.data) ? tp.data : [])
      setTopPages(Array.isArray(pg.data) ? pg.data : [])
      setClickEarnings(ce.error ? null : ce.data ?? null)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  const chartData = series.map((row) => ({
    day: row.day,
    clicks: row.clicks,
  }))

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Overview
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Clicks, catalog health, and manual commission estimates.
        </p>
      </div>

      {err ? (
        <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
          {err}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total clicks"
          value={stats?.total_clicks?.toLocaleString() ?? '—'}
          sub="All time"
          icon={MousePointerClick}
        />
        <StatCard
          title="Clicks (30d)"
          value={stats?.clicks_30d?.toLocaleString() ?? '—'}
          sub="Last 30 days"
          icon={Sparkles}
        />
        <StatCard
          title="Est. monthly commission"
          value={formatMoney(stats?.estimated_monthly_commission ?? 0)}
          sub="Σ price × commission% × est. sales (per product)"
          icon={Wallet}
        />
        <StatCard
          title="Published products"
          value={stats?.published_products?.toLocaleString() ?? '—'}
          sub={`Draft posts: ${stats?.draft_posts ?? 0}`}
          icon={Package}
        />
      </div>

      {clickEarnings ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            title="Click-based est. (30d)"
            value={formatMoney(clickEarnings.estimated_earnings_period ?? 0)}
            sub={`Conv. ${((clickEarnings.conversion_rate ?? 0) * 100).toFixed(2)}% · ${clickEarnings.period_clicks ?? 0} clicks`}
            icon={Wallet}
          />
          <StatCard
            title="Click-based est. (month)"
            value={formatMoney(clickEarnings.estimated_earnings_month ?? 0)}
            sub={`${clickEarnings.monthly_clicks ?? 0} clicks MTD`}
            icon={Sparkles}
          />
          <StatCard
            title="Click-based est. (today UTC)"
            value={formatMoney(clickEarnings.estimated_earnings_today ?? 0)}
            sub={`${clickEarnings.daily_clicks ?? 0} clicks today`}
            icon={MousePointerClick}
          />
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-5">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/80 lg:col-span-3"
        >
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Clicks per day
          </h2>
          <div className="mt-4 h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="fillClicks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-white/10" />
                <XAxis dataKey="day" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                <YAxis allowDecimals={false} tick={{ fontSize: 10 }} stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid rgba(148,163,184,0.3)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="clicks"
                  stroke="#6366f1"
                  fill="url(#fillClicks)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <div className="space-y-6 lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/80"
          >
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Top products (clicks)
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {topProducts.length === 0 ? (
                <li className="text-slate-500">No data yet.</li>
              ) : (
                topProducts.map((p) => (
                  <li
                    key={p.product_id}
                    className="flex justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 dark:bg-white/5"
                  >
                    <span className="truncate text-slate-700 dark:text-slate-200">
                      {p.title}
                    </span>
                    <span className="shrink-0 font-medium text-indigo-600 dark:text-indigo-300">
                      {p.clicks}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/80"
          >
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Top paths
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {topPages.length === 0 ? (
                <li className="text-slate-500">No data yet.</li>
              ) : (
                topPages.map((r) => (
                  <li
                    key={r.page_path}
                    className="flex justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 dark:bg-white/5"
                  >
                    <span className="truncate font-mono text-xs text-slate-600 dark:text-slate-300">
                      {r.page_path}
                    </span>
                    <span className="shrink-0 font-medium text-indigo-600 dark:text-indigo-300">
                      {r.clicks}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
