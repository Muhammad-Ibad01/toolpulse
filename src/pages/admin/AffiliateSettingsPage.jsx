import { useCallback, useEffect, useState } from 'react'
import { Percent } from 'lucide-react'
import AnalyticsCard from '../../components/analytics/AnalyticsCard'
import Button from '../../components/ui/Button'
import { fetchAffiliateDefaults, saveAffiliateDefaults } from '../../services/analyticsService'
import { DEFAULT_CONVERSION_RATE } from '../../utils/commissionCalculator'

export default function AffiliateSettingsPage() {
  const [conversionPct, setConversionPct] = useState(DEFAULT_CONVERSION_RATE * 100)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setMsg('')
    const { data, error } = await fetchAffiliateDefaults()
    if (error) {
      setMsg(error.message)
      setLoading(false)
      return
    }
    const raw = data?.conversion_rate ?? data?.conversionRate
    const rate = raw != null ? Number(raw) : DEFAULT_CONVERSION_RATE
    setConversionPct((Number.isFinite(rate) ? rate : DEFAULT_CONVERSION_RATE) * 100)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function onSave(e) {
    e.preventDefault()
    setSaving(true)
    setMsg('')
    const pct = Number(conversionPct)
    if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
      setMsg('Enter a conversion rate between 0 and 100 (%).')
      setSaving(false)
      return
    }
    const { error } = await saveAffiliateDefaults({ conversion_rate: pct / 100 })
    if (error) setMsg(error.message)
    else setMsg('Saved. Analytics will use this for click-based earnings.')
    setSaving(false)
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Affiliate settings</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Global assumptions for estimated earnings when networks do not expose live commissions.
        </p>
      </div>

      <AnalyticsCard
        title="Model"
        value="Manual funnel"
        sub="Earnings ≈ clicks × conversion × price × (commission % ÷ 100). Tune conversion to match your traffic quality."
        icon={Percent}
      />

      <form
        onSubmit={onSave}
        className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900/80"
      >
        <label className="block text-sm font-medium text-slate-800 dark:text-slate-200">
          Assumed conversion rate (%)
          <input
            type="number"
            step="0.01"
            min={0}
            max={100}
            disabled={loading}
            value={loading ? '' : String(conversionPct)}
            onChange={(e) => setConversionPct(parseFloat(e.target.value) || 0)}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-white/10 dark:bg-slate-950 dark:text-white"
          />
        </label>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Default seed is 2%. Stored in Supabase <code className="rounded bg-slate-100 px-1 dark:bg-white/10">app_settings</code>{' '}
          under key <code className="rounded bg-slate-100 px-1 dark:bg-white/10">affiliate_defaults</code>.
        </p>
        {msg ? (
          <p
            className={`rounded-lg px-3 py-2 text-sm ${
              msg.startsWith('Saved')
                ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                : 'bg-rose-500/10 text-rose-800 dark:text-rose-200'
            }`}
          >
            {msg}
          </p>
        ) : null}
        <div className="flex justify-end">
          <Button type="submit" disabled={saving || loading}>
            {saving ? 'Saving…' : 'Save settings'}
          </Button>
        </div>
      </form>
    </div>
  )
}
