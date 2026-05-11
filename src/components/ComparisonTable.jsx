import { motion } from 'framer-motion'
import { Check, Crown, X } from 'lucide-react'
import { comparisonColumns, comparisonRows } from '../data/siteContent'
import Container from './layout/Container'
import SectionHeading from './ui/SectionHeading'

function CellValue({ value }) {
  if (typeof value === 'boolean') {
    return value ? (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/25">
        <Check className="h-4 w-4" aria-label="Included" />
      </span>
    ) : (
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-rose-500/10 text-rose-300 ring-1 ring-rose-500/20">
        <X className="h-4 w-4" aria-label="Not included" />
      </span>
    )
  }
  return (
    <span className="text-sm font-medium text-slate-200">{value}</span>
  )
}

export default function ComparisonTable() {
  return (
    <section
      id="compare"
      className="relative bg-slate-950 py-20 sm:py-24"
      aria-labelledby="compare-heading"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(99,102,241,0.22),transparent)]"
        aria-hidden
      />
      <Container className="relative">
        <SectionHeading
          dark
          eyebrow="Decision-ready"
          title="Compare the leaders in one view"
          description="Pricing, posture, and practical fit—summarized for stakeholders who need a single slide, not a spreadsheet."
          titleId="compare-heading"
        />

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] shadow-glow backdrop-blur-xl"
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <caption className="sr-only">
                Comparison of top three featured products across pricing,
                features, and ratings.
              </caption>
              <thead>
                <tr className="border-b border-white/10">
                  <th
                    scope="col"
                    className="px-4 py-5 text-xs font-semibold uppercase tracking-wider text-slate-500 sm:px-6"
                  >
                    Capability
                  </th>
                  {comparisonColumns.map((col) => (
                    <th
                      key={col.id}
                      scope="col"
                      className={`relative px-4 py-5 sm:px-6 ${
                        col.bestChoice
                          ? 'bg-gradient-to-b from-indigo-500/15 to-transparent'
                          : ''
                      }`}
                    >
                      {col.bestChoice ? (
                        <span className="absolute right-4 top-3 inline-flex items-center gap-1 rounded-full bg-indigo-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-md ring-1 ring-white/20">
                          <Crown className="h-3 w-3" aria-hidden />
                          Best fit
                        </span>
                      ) : null}
                      <span className="mt-6 block text-sm font-semibold text-white sm:text-base">
                        {col.name}
                      </span>
                      <span className="mt-1 block text-xs font-medium text-slate-400">
                        {col.price}
                      </span>
                      <span className="mt-2 inline-flex items-center gap-1 text-xs text-amber-300">
                        ★ {col.rating}
                        <span className="text-slate-500">
                          ({col.reviews.toLocaleString()})
                        </span>
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr
                    key={row.label}
                    className="border-b border-white/5 last:border-0"
                  >
                    <th
                      scope="row"
                      className="px-4 py-4 text-sm font-medium text-slate-300 sm:px-6"
                    >
                      {row.label}
                    </th>
                    {row.values.map((cell, idx) => {
                      const col = comparisonColumns[idx]
                      return (
                        <td
                          key={`${row.label}-${col?.id ?? idx}`}
                          className={`px-4 py-4 sm:px-6 ${
                            col?.bestChoice
                              ? 'bg-indigo-500/[0.06]'
                              : 'bg-transparent'
                          }`}
                        >
                          <div className="flex justify-center sm:justify-start">
                            <CellValue value={cell} />
                          </div>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </Container>
    </section>
  )
}
