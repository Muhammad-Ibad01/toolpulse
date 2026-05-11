import { motion } from 'framer-motion'
import { AlertCircle } from 'lucide-react'
import { usePublicProducts } from '../hooks/usePublicProducts'
import { isSupabaseConfigured } from '../lib/supabaseClient'
import ProductCard from './products/ProductCard'
import Container from './layout/Container'
import SectionHeading from './ui/SectionHeading'

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.06 },
  },
}

function ProductGridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-card"
        >
          <div className="h-44 bg-slate-200/80 dark:bg-slate-800/80" />
          <div className="space-y-3 p-6">
            <div className="h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3 w-full rounded bg-slate-100 dark:bg-slate-800/80" />
            <div className="h-3 w-5/6 rounded bg-slate-100 dark:bg-slate-800/80" />
            <div className="h-10 w-full rounded-2xl bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function FeaturedProducts() {
  const { products, loading, error } = usePublicProducts()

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

        {error && isSupabaseConfigured ? (
          <div
            className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100"
            role="alert"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            <div>
              <p className="font-medium">Could not load live catalog</p>
              <p className="mt-1 text-amber-800/90 dark:text-amber-200/90">
                Showing curated fallbacks. Check env vars and Supabase policies. ({error})
              </p>
            </div>
          </div>
        ) : null}

        {loading ? (
          <ProductGridSkeleton />
        ) : (
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </motion.div>
        )}
      </Container>
    </section>
  )
}
