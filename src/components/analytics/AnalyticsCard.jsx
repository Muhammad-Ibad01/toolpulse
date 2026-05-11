export default function AnalyticsCard({ title, value, sub, icon: Icon, className = '' }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/80 ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="mt-2 truncate text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>
          {sub ? <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub}</p> : null}
        </div>
        {Icon ? (
          <span className="shrink-0 rounded-xl bg-indigo-500/10 p-2 text-indigo-600 dark:text-indigo-300">
            <Icon className="h-5 w-5" />
          </span>
        ) : null}
      </div>
    </div>
  )
}
