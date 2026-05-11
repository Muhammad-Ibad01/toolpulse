import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Send } from 'lucide-react'
import Container from './layout/Container'

export default function Newsletter() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle')

  function handleSubmit(e) {
    e.preventDefault()
    if (!email.trim()) return
    setStatus('ok')
    setEmail('')
  }

  return (
    <section
      id="newsletter"
      className="relative py-20 sm:py-24"
      aria-labelledby="newsletter-heading"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-50 via-indigo-50/40 to-slate-50"
        aria-hidden
      />
      <Container className="relative">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-[2rem] border border-white/40 bg-white/40 p-8 shadow-glow backdrop-blur-2xl sm:p-10 lg:p-12"
        >
          <div
            className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-indigo-400/30 blur-3xl"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-cyan-400/25 blur-3xl"
            aria-hidden
          />

          <div className="relative grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-white/60 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700">
                <Mail className="h-3.5 w-3.5" aria-hidden />
                Weekly brief
              </div>
              <h2
                id="newsletter-heading"
                className="mt-4 text-balance text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
              >
                One email. The five signals worth your budget.
              </h2>
              <p className="mt-3 max-w-xl text-pretty text-sm leading-relaxed text-slate-600 sm:text-base">
                Join operators who get release notes, pricing shifts, and
                security advisories—curated, labeled, and free. Unsubscribe
                anytime; we never sell addresses.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="relative flex flex-col gap-3 rounded-2xl border border-white/50 bg-white/55 p-4 shadow-card backdrop-blur sm:flex-row sm:items-center sm:p-2 sm:pr-2"
              noValidate
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                placeholder="you@company.com"
                value={email}
                onChange={(e) => {
                  setStatus('idle')
                  setEmail(e.target.value)
                }}
                className="h-12 w-full flex-1 rounded-xl border border-transparent bg-transparent px-4 text-sm text-slate-900 outline-none ring-indigo-500/0 transition placeholder:text-slate-400 focus-visible:ring-2 sm:h-11"
              />
              <button
                type="submit"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white shadow-soft transition hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 sm:h-11"
              >
                Subscribe
                <Send className="h-4 w-4" aria-hidden />
              </button>
            </form>
          </div>

          {status === 'ok' ? (
            <motion.p
              role="status"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative mt-6 text-center text-sm font-medium text-emerald-700"
            >
              Thanks—watch your inbox for the next drop.
            </motion.p>
          ) : (
            <p className="relative mt-4 text-center text-xs text-slate-500">
              By subscribing you agree to receive marketing emails from
              ToolPulse. See our privacy policy for details.
            </p>
          )}
        </motion.div>
      </Container>
    </section>
  )
}
