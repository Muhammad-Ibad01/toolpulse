import { motion } from 'framer-motion'
import { ArrowRight, Play, Star } from 'lucide-react'
import { products } from '../data/siteContent'
import Container from './layout/Container'

const floatCard = {
  initial: { opacity: 0, y: 28, scale: 0.96 },
  animate: (i) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { delay: 0.15 + i * 0.12, duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  }),
}

export default function Hero() {
  const preview = products.slice(0, 3)

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-slate-950 pb-20 pt-28 sm:pb-28 sm:pt-32 lg:pt-36"
      aria-labelledby="hero-heading"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-hero-mesh bg-noise opacity-90"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-32 top-1/3 h-72 w-72 rounded-full bg-indigo-600/30 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl"
        aria-hidden
      />

      <Container className="relative grid gap-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-12">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-200"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]" />
            Live stack intel
          </motion.div>

          <motion.h1
            id="hero-heading"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05, duration: 0.55 }}
            className="mt-6 text-balance text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.05]"
          >
            Curated AI & SaaS picks that{' '}
            <span className="bg-gradient-to-r from-indigo-300 via-white to-cyan-200 bg-clip-text text-transparent">
              teams actually adopt
            </span>
            .
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.55 }}
            className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-slate-300 sm:text-lg"
          >
            Independent reviews, transparent affiliate disclosures, and
            side-by-side comparisons—built for founders, operators, and IT
            buyers who need signal, not noise.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.55 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <a
              href="#picks"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-soft transition hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Browse top picks
              <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
            <a
              href="#compare"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden />
              See comparisons
            </a>
          </motion.div>

          <motion.dl
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.26, duration: 0.55 }}
            className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-8 sm:gap-6"
          >
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Avg. savings
              </dt>
              <dd className="mt-1 text-2xl font-semibold text-white">32%</dd>
              <dd className="text-xs text-slate-400">vs. shelf list</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Time to shortlist
              </dt>
              <dd className="mt-1 text-2xl font-semibold text-white">48h</dd>
              <dd className="text-xs text-slate-400">with our matrix</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Reader score
              </dt>
              <dd className="mt-1 flex items-center gap-1 text-2xl font-semibold text-white">
                4.9
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" aria-hidden />
              </dd>
              <dd className="text-xs text-slate-400">editorial quality</dd>
            </div>
          </motion.dl>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/10 to-white/5 p-4 shadow-glow backdrop-blur-xl sm:p-5"
          >
            <div className="absolute -inset-px rounded-[2rem] bg-gradient-to-br from-indigo-500/40 via-transparent to-cyan-400/30 opacity-60 blur-sm" />
            <div className="relative space-y-4">
              {preview.map((p, i) => (
                <motion.article
                  key={p.id}
                  custom={i}
                  variants={floatCard}
                  initial="initial"
                  animate="animate"
                  className={`flex gap-4 rounded-2xl border border-white/10 bg-slate-950/60 p-3 shadow-card ring-1 ring-white/5 ${
                    i === 0 ? 'animate-float' : i === 1 ? 'animate-float-delayed' : ''
                  }`}
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
                    <img
                      src={p.image}
                      alt=""
                      className="h-full w-full object-cover"
                      loading="eager"
                      decoding="async"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-center">
                    <p className="truncate text-sm font-semibold text-white">
                      {p.name}
                    </p>
                    <p className="text-xs text-slate-400">{p.category}</p>
                    <div className="mt-2 flex items-center gap-2 text-xs text-amber-300">
                      <Star className="h-3.5 w-3.5 fill-current" aria-hidden />
                      <span className="font-medium text-slate-200">
                        {p.rating}
                      </span>
                      <span className="text-slate-500">
                        ({p.reviews.toLocaleString()} reviews)
                      </span>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </motion.div>

          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="pointer-events-none absolute -bottom-6 -left-6 hidden h-24 w-24 rounded-2xl border border-white/10 bg-white/5 blur-0 lg:block"
          />
        </div>
      </Container>
    </section>
  )
}
