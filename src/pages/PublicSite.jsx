import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import FeaturedProducts from '../components/FeaturedProducts'
import ComparisonTable from '../components/ComparisonTable'
import WhyTrustUs from '../components/WhyTrustUs'
import Testimonials from '../components/Testimonials'
import FAQ from '../components/FAQ'
import Newsletter from '../components/Newsletter'
import Footer from '../components/Footer'
import SeoHead from '../components/seo/SeoHead'
import { site } from '../data/siteContent'

export default function PublicSite() {
  return (
    <div className="min-h-dvh bg-slate-50">
      <SeoHead
        title={`${site.name} — Curated AI & SaaS picks you can trust`}
        description="Independent reviews, live comparisons, and transparent affiliate picks for teams building with AI."
        canonicalPath="/"
        ogImage="https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&h=630&fit=crop&q=80"
        keywords="AI tools, SaaS reviews, productivity software, affiliate deals, software comparison"
      />
      <a
        href="#picks"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-900 focus:shadow-lg"
      >
        Skip to featured picks
      </a>
      <Navbar />
      <main>
        <Hero />
        <FeaturedProducts />
        <ComparisonTable />
        <WhyTrustUs />
        <Testimonials />
        <FAQ />
        <Newsletter />
      </main>
      <Footer />
    </div>
  )
}
