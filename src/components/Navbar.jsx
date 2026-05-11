import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, Sparkles, X } from 'lucide-react'
import { navLinks, site } from '../data/siteContent'
import Container from './layout/Container'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <motion.div
        initial={false}
        animate={{
          backgroundColor: scrolled
            ? 'rgba(15, 23, 42, 0.72)'
            : 'rgba(15, 23, 42, 0)',
          backdropFilter: scrolled ? 'blur(16px)' : 'blur(0px)',
          borderBottomColor: scrolled
            ? 'rgba(148, 163, 184, 0.15)'
            : 'rgba(148, 163, 184, 0)',
        }}
        transition={{ duration: 0.35 }}
        className="border-b border-transparent"
      >
        <Container className="flex h-16 items-center justify-between gap-4 sm:h-[4.25rem]">
          <a
            href="#top"
            className="group flex items-center gap-2 rounded-lg outline-none ring-offset-2 ring-offset-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 text-white shadow-glow ring-1 ring-white/20">
              <Sparkles className="h-4 w-4" aria-hidden />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-semibold tracking-tight text-white">
                {site.name}
              </span>
              <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">
                {site.tagline}
              </span>
            </span>
          </a>

          <nav
            className="hidden items-center gap-1 md:flex"
            aria-label="Primary"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200/90 transition hover:bg-white/5 hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <a
              href="#newsletter"
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-soft transition hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Get weekly picks
            </a>
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </Container>
      </motion.div>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
            className="border-b border-white/10 bg-slate-950/95 px-4 py-4 shadow-2xl backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="rounded-xl px-3 py-3 text-base font-medium text-slate-100 hover:bg-white/5"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#newsletter"
                className="mt-2 rounded-full bg-white px-4 py-3 text-center text-sm font-semibold text-slate-900"
                onClick={() => setOpen(false)}
              >
                Get weekly picks
              </a>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
