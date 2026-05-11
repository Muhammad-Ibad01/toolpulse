import { Code2, Share2, Users } from 'lucide-react'
import { navLinks, site } from '../data/siteContent'
import Container from './layout/Container'

const footerLinks = [
  { label: 'Privacy', href: '#' },
  { label: 'Disclosures', href: '#trust' },
  { label: 'Contact', href: '#newsletter' },
  { label: 'Admin', href: '/admin/login' },
]

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer
      className="border-t border-white/10 bg-slate-950 py-14 text-slate-400"
      role="contentinfo"
    >
      <Container>
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
              {site.name}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Curated intelligence for buyers of AI and SaaS. Links may earn
              commissions; editorial standards never bend for partners.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:gap-16">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Explore
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                {navLinks.map((l) => (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      className="text-slate-300 transition hover:text-white"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Legal
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                {footerLinks.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      className="text-slate-300 transition hover:text-white"
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Social
              </h2>
              <div className="mt-3 flex gap-3">
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10 hover:text-white"
                  aria-label="X (Twitter)"
                >
                  <Share2 className="h-4 w-4" aria-hidden />
                </a>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10 hover:text-white"
                  aria-label="GitHub"
                >
                  <Code2 className="h-4 w-4" aria-hidden />
                </a>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition hover:bg-white/10 hover:text-white"
                  aria-label="LinkedIn"
                >
                  <Users className="h-4 w-4" aria-hidden />
                </a>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-12 border-t border-white/10 pt-8 text-center text-xs text-slate-500">
          © {year} {site.name}. All rights reserved. Built for fast static
          hosting—swap the canonical URL when you deploy your own domain.
        </p>
      </Container>
    </footer>
  )
}
