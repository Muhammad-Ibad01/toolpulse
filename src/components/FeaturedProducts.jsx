import { motion } from 'framer-motion'
import { ArrowUpRight, Star } from 'lucide-react'
import { usePublicProducts } from '../hooks/usePublicProducts'
import Container from './layout/Container'
import SectionHeading from './ui/SectionHeading'

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.06 },
  },
}

const item = {
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
}

export default function FeaturedProducts() {
  const { products } = usePublicProducts()

  return (
    <section
      id="picks"
      className="relative border-t border-slate-200/80 bg-slate-50 py-20 sm:py-24"
      aria-labelledby="picks-heading"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-200 to-transparent"
        aria-hidden
      />
      <Container>
        <SectionHeading
          eyebrow="Featured stack"
          title="Products teams are buying right now"
          description="Each pick is stress-tested across onboarding, security, and real workflows—not buzzword bingo."
          titleId="picks-heading"
        />

        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {products.map((p) => (
            <motion.article
              key={p.id}
              variants={item}
              whileHover={{ y: -6 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card ring-1 ring-slate-900/5"
            >
              <div
                className={`relative h-44 overflow-hidden bg-gradient-to-br ${p.accent}`}
              >
                <img
                  src={p.image}
                  alt=""
                  className="h-full w-full object-cover opacity-95 transition duration-500 group-hover:scale-[1.04]"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/55 via-transparent to-transparent" />
                <span className="absolute left-4 top-4 inline-flex rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-800 shadow-sm backdrop-blur">
                  {p.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <h3
                    id={`${p.id}-title`}
                    className="text-lg font-semibold tracking-tight text-slate-900"
                  >
                    {p.name}
                  </h3>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-100">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden />
                    {p.rating}
                  </span>
                </div>
                <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
                  {p.description}
                </p>
                <p className="mt-4 text-xs font-medium uppercase tracking-wider text-slate-400">
                  {p.reviews.toLocaleString()} verified reviews · {p.price}
                </p>
                <a
                  href={p.href}
                  {...(p.href.startsWith('/go/')
                    ? { rel: 'nofollow' }
                    : { target: '_blank', rel: 'noopener noreferrer sponsored' })}
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                  aria-describedby={`${p.id}-title`}
                >
                  {p.cta}
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
              </div>
            </motion.article>
          ))}
        </motion.div>
      </Container>
    </section>
  )
}
