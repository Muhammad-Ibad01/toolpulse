import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import FeaturedProducts from '../components/FeaturedProducts'
import ComparisonTable from '../components/ComparisonTable'
import WhyTrustUs from '../components/WhyTrustUs'
import Testimonials from '../components/Testimonials'
import FAQ from '../components/FAQ'
import Newsletter from '../components/Newsletter'
import Footer from '../components/Footer'

export default function PublicSite() {
  return (
    <div className="min-h-dvh bg-slate-50">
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
