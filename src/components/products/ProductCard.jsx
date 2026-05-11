import { motion } from 'framer-motion'
import { ArrowUpRight, Star } from 'lucide-react'

const item = {
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
}

/**
 * @param {object} props.product
 * @param {string} props.product.id - stable key (slug or uuid)
 * @param {string} props.product.name
 * @param {string} props.product.category
 * @param {string} props.product.description
 * @param {number} props.product.rating
 * @param {number} props.product.reviews
 * @param {string} props.product.price
 * @param {string} props.product.cta
 * @param {string} props.product.href
 * @param {string} props.product.image
 * @param {string} props.product.accent
 */
export default function ProductCard({ product: p }) {
  const isTracked = p.href.startsWith('/go/')
  const imageAlt = p.image ? `${p.name} — product image` : ''

  return (
    <motion.article
      variants={item}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card ring-1 ring-slate-900/5"
    >
      <div className={`relative h-44 overflow-hidden bg-gradient-to-br ${p.accent}`}>
        {p.image ? (
          <img
            src={p.image}
            alt={imageAlt}
            className="h-full w-full object-cover opacity-95 transition duration-500 group-hover:scale-[1.04]"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-slate-200/50 text-sm text-slate-500">
            Image coming soon
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/55 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 inline-flex max-w-[85%] truncate rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-800 shadow-sm backdrop-blur">
          {p.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 id={`${p.id}-title`} className="text-lg font-semibold tracking-tight text-slate-900">
            {p.name}
          </h3>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-100">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden />
            {p.rating}
          </span>
        </div>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">{p.description}</p>
        <p className="mt-4 text-xs font-medium uppercase tracking-wider text-slate-400">
          {p.reviews.toLocaleString()} verified reviews · {p.price}
        </p>
        <a
          href={p.href}
          {...(isTracked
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
  )
}
