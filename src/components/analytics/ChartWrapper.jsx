import { ResponsiveContainer } from 'recharts'

/**
 * Ensures Recharts gets a measurable parent (avoids width/height -1 warnings).
 */
export default function ChartWrapper({ title, description, heightClass = 'h-64', children }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-white/10 dark:bg-slate-900/80">
      {title ? (
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h2>
      ) : null}
      {description ? (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{description}</p>
      ) : null}
      <div className={`mt-4 w-full min-w-0 ${heightClass}`}>
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </div>
  )
}
