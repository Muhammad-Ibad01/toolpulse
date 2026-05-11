import { motion } from 'framer-motion'
import { BadgeCheck, FlaskConical, ShieldCheck } from 'lucide-react'
import { trustBadges, trustStats } from '../data/siteContent'
import Container from './layout/Container'
import SectionHeading from './ui/SectionHeading'

const icons = {
  shield: ShieldCheck,
  flask: FlaskConical,
  badge: BadgeCheck,
}

export default function WhyTrustUs() {
  return (
    <section
      id="trust"
      className="border-t border-slate-200/80 bg-white py-20 sm:py-24"
      aria-labelledby="trust-heading"
    >
      <Container>
        <SectionHeading
          eyebrow="Why ToolPulse"
          title="Editorial rigor you can brief your CFO on"
          description="We monetize through partner programs—but never at the expense of accuracy. Here is how we keep the ledger clean."
          titleId="trust-heading"
        />

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-50px' }}
          variants={{
            hidden: {},
            show: {
              transition: { staggerChildren: 0.07 },
            },
          }}
          className="mb-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
          role="list"
        >
          {trustStats.map((s) => (
            <motion.div
              key={s.label}
              role="listitem"
              variants={{
                hidden: { opacity: 0, y: 16 },
                show: { opacity: 1, y: 0 },
              }}
              className="rounded-3xl border border-slate-200/90 bg-slate-50 p-6 shadow-sm"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {s.label}
              </p>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
                {s.value}
              </p>
            </motion.div>
          ))}
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-3">
          {trustBadges.map((b, i) => {
            const Icon = icons[b.icon] ?? ShieldCheck
            return (
              <motion.article
                key={b.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: i * 0.06, duration: 0.45 }}
                className="flex flex-col rounded-3xl border border-slate-200/90 bg-gradient-to-b from-white to-slate-50 p-6 shadow-card ring-1 ring-slate-900/5"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 ring-1 ring-indigo-500/15">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">
                  {b.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {b.body}
                </p>
              </motion.article>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
