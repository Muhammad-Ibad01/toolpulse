/** Public site base (no trailing slash). Uses Vite env on Netlify builds; falls back to current origin in the browser. */
export function getPublicSiteUrl() {
  const fromEnv = import.meta.env.VITE_PUBLIC_SITE_URL
  if (fromEnv) return String(fromEnv).replace(/\/$/, '')
  if (typeof window !== 'undefined' && window.location?.origin) return window.location.origin
  return 'http://localhost:5173'
}

export const site = {
  name: 'ToolPulse',
  tagline: 'Curated AI & SaaS',
  get url() {
    return getPublicSiteUrl()
  },
}

export const navLinks = [
  { label: 'Picks', href: '#picks' },
  { label: 'Compare', href: '#compare' },
  { label: 'Why us', href: '#trust' },
  { label: 'Stories', href: '#stories' },
  { label: 'FAQ', href: '#faq' },
]

export const products = [
  {
    id: 'notion-ai',
    name: 'Notion AI',
    category: 'Workspace AI',
    description:
      'Inline AI that drafts, summarizes, and translates inside your wiki—ideal for product teams living in Notion.',
    rating: 4.8,
    reviews: 18420,
    price: '$10 / user / mo',
    cta: 'View deal',
    href: 'https://www.notion.so/product/ai',
    image:
      'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=800&q=80&auto=format&fit=crop',
    accent: 'from-violet-500/20 to-fuchsia-500/10',
  },
  {
    id: 'jasper',
    name: 'Jasper',
    category: 'Marketing AI',
    description:
      'Brand voice–aware campaigns, long-form SEO, and ads at scale with guardrails for enterprise marketing.',
    rating: 4.7,
    reviews: 9620,
    price: 'From $49 / mo',
    cta: 'See pricing',
    href: 'https://www.jasper.ai',
    image:
      'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80&auto=format&fit=crop',
    accent: 'from-amber-500/20 to-orange-500/10',
  },
  {
    id: 'loom',
    name: 'Loom',
    category: 'Async video',
    description:
      'Record once, share everywhere—async updates that cut meetings and keep distributed teams aligned.',
    rating: 4.6,
    reviews: 22100,
    price: 'Free tier + Pro',
    cta: 'Try Loom',
    href: 'https://www.loom.com',
    image:
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80&auto=format&fit=crop',
    accent: 'from-sky-500/20 to-cyan-500/10',
  },
  {
    id: 'linear',
    name: 'Linear',
    category: 'Product delivery',
    description:
      'Issue tracking that feels fast—keyboard-first UX, cycles, and roadmaps built for modern software teams.',
    rating: 4.9,
    reviews: 12840,
    price: 'From $8 / user / mo',
    cta: 'Start trial',
    href: 'https://linear.app',
    image:
      'https://images.unsplash.com/photo-1553877522-43269d4ea984?w=800&q=80&auto=format&fit=crop',
    accent: 'from-indigo-500/20 to-blue-500/10',
  },
  {
    id: 'cursor',
    name: 'Cursor',
    category: 'AI code editor',
    description:
      'Agentic edits across your repo with context-aware models—what senior engineers reach for daily.',
    rating: 4.8,
    reviews: 15300,
    price: 'Free + Pro',
    cta: 'Download',
    href: 'https://cursor.com',
    image:
      'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80&auto=format&fit=crop',
    accent: 'from-emerald-500/20 to-teal-500/10',
  },
  {
    id: 'superhuman',
    name: 'Superhuman',
    category: 'Email productivity',
    description:
      'Blazing inbox workflows with AI triage—built for founders and closers who live in email.',
    rating: 4.5,
    reviews: 4100,
    price: 'From $30 / mo',
    cta: 'Request access',
    href: 'https://superhuman.com',
    image:
      'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&q=80&auto=format&fit=crop',
    accent: 'from-rose-500/20 to-pink-500/10',
  },
]

/** First three products drive the comparison matrix */
export const comparisonColumns = [
  { ...products[0], bestChoice: false },
  { ...products[1], bestChoice: true },
  { ...products[2], bestChoice: false },
]

export const comparisonRows = [
  {
    label: 'Primary use case',
    values: ['Docs & wikis', 'Campaign copy', 'Async video'],
  },
  {
    label: 'Free tier',
    values: [true, false, true],
  },
  {
    label: 'SOC2 / enterprise',
    values: [true, true, true],
  },
  {
    label: 'Native mobile',
    values: [true, true, true],
  },
  {
    label: 'API / automation',
    values: [true, true, true],
  },
  {
    label: 'Avg. time-to-value',
    values: ['1 day', '3 days', 'Same day'],
  },
]

export const trustStats = [
  { value: '120K+', label: 'Readers / quarter' },
  { value: '48', label: 'Tools stress-tested' },
  { value: '4.8', label: 'Avg. editorial score' },
  { value: '12 yrs', label: 'Combined team experience' },
]

export const trustBadges = [
  {
    title: 'Editorial independence',
    body: 'We decline sponsorships that require biased rankings. Picks follow the same scorecard.',
    icon: 'shield',
  },
  {
    title: 'Hands-on testing',
    body: 'Every featured product is run through real workflows—not scraped spec sheets.',
    icon: 'flask',
  },
  {
    title: 'Transparent affiliates',
    body: 'Some links earn us a commission at no extra cost. We label every partner relationship.',
    icon: 'badge',
  },
]

export const testimonials = [
  {
    quote:
      'ToolPulse cut our vendor shortlist from twelve to three in a week. The comparison matrix alone saved legal review time.',
    name: 'Maya Chen',
    role: 'VP Operations, Northwind Labs',
    initials: 'MC',
  },
  {
    quote:
      'Finally a roundup that reads like a product team wrote it—clear tradeoffs, no hype adjectives.',
    name: 'Jordan Ellis',
    role: 'Head of IT, Brightstack',
    initials: 'JE',
  },
  {
    quote:
      'We send the FAQ section to execs before budget meetings. It answers the procurement questions upfront.',
    name: 'Samira Patel',
    role: 'Finance Lead, Kitehold',
    initials: 'SP',
  },
]

export const faqItems = [
  {
    id: 'affiliate',
    q: 'Do affiliate links change your rankings?',
    a: 'No. Rankings follow a weighted scorecard (UX, support, roadmap velocity, security). Affiliate partnerships never move a product above its earned tier.',
  },
  {
    id: 'updates',
    q: 'How often are reviews refreshed?',
    a: 'Major updates ship quarterly or when a vendor changes pricing, models, or compliance posture. Breaking news (security incidents) is published within 48 hours.',
  },
  {
    id: 'teams',
    q: 'Can we request a bespoke shortlist for our stack?',
    a: 'Yes—teams on our newsletter reply thread get a complementary stack audit once per quarter. Enterprise advisory is available separately.',
  },
  {
    id: 'criteria',
    q: 'What data do you collect on the site?',
    a: 'We run privacy-first analytics (aggregated page views, no fingerprinting). Newsletter emails are double opt-in and never sold.',
  },
]
