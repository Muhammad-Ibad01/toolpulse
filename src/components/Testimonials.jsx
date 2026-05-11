import { motion } from 'framer-motion'
import { Quote } from 'lucide-react'
import { testimonials } from '../data/siteContent'
import Container from './layout/Container'
import SectionHeading from './ui/SectionHeading'

export default function Testimonials() {
  return (
    <section
      id="stories"
      className="relative overflow-hidden bg-slate-950 py-20 sm:py-24"
      aria-labelledby="stories-heading"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-noise opacity-40 mix-blend-overlay"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-24 top-10 h-64 w-64 rounded-full bg-indigo-600/25 blur-3xl"
        aria-hidden
      />

      <Container className="relative">
        <SectionHeading
          dark
          eyebrow="Proof"
          title="Leaders who trust our shortlists"
          description="Operators, IT, and finance—teams that need receipts, not landing page claims."
          titleId="stories-heading"
        />

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.1 } },
          }}
          className="grid gap-6 lg:grid-cols-3"
        >
          {testimonials.map((t) => (
            <motion.figure
              key={t.name}
              variants={{
                hidden: { opacity: 0, y: 26 },
                show: { opacity: 1, y: 0 },
              }}
              whileHover={{ y: -4 }}
              transition={{ type: 'spring', stiffness: 280, damping: 20 }}
              className="relative flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-card backdrop-blur-md"
            >
              <Quote
                className="absolute right-6 top-6 h-8 w-8 text-indigo-400/30"
                aria-hidden
              />
              <blockquote className="relative z-10 flex-1 text-sm leading-relaxed text-slate-200">
                “{t.quote}”
              </blockquote>
              <figcaption className="relative z-10 mt-6 flex items-center gap-3 border-t border-white/10 pt-5">
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-sm font-bold text-white shadow-md"
                  aria-hidden
                >
                  {t.initials}
                </span>
                <div>
                  <cite className="not-italic text-sm font-semibold text-white">
                    {t.name}
                  </cite>
                  <p className="text-xs text-slate-400">{t.role}</p>
                </div>
              </figcaption>
            </motion.figure>
          ))}
        </motion.div>
      </Container>
    </section>
  )
}
