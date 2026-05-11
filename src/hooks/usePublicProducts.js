import { useEffect, useMemo, useState } from 'react'
import { products as staticProducts } from '../data/siteContent'
import { isSupabaseConfigured } from '../lib/supabaseClient'
import { fetchPublicProducts } from '../services/productsService'

function mapRow(p) {
  const code = p.affiliate_link_code
  const stableId = p.slug || p.id || p.title
  return {
    id: stableId,
    name: p.title,
    category: p.category_name || 'General',
    description: p.short_description || p.description || '',
    rating: Number(p.rating) || 0,
    reviews: p.review_count ?? 0,
    price: p.price_display || '',
    cta: 'View deal',
    href: code ? `/go/${encodeURIComponent(code)}` : '#',
    image: p.primary_image_url || '',
    accent: p.accent_class || 'from-indigo-500/20 to-blue-500/10',
  }
}

/**
 * Loads published products from Supabase when configured; otherwise static JSON.
 */
export function usePublicProducts() {
  const [remote, setRemote] = useState([])
  const [loading, setLoading] = useState(!!isSupabaseConfigured)
  const [usedRemote, setUsedRemote] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function run() {
      if (!isSupabaseConfigured) {
        setLoading(false)
        return
      }
      setError(null)
      const { data, error: fetchError } = await fetchPublicProducts()
      if (cancelled) return
      if (fetchError) {
        console.warn('[usePublicProducts]', fetchError.message)
        setError(fetchError.message)
        setLoading(false)
        return
      }
      const list = Array.isArray(data) ? data : []
      if (list.length) {
        setRemote(list.map(mapRow))
        setUsedRemote(true)
      }
      setLoading(false)
    }
    run()
    return () => {
      cancelled = true
    }
  }, [])

  const products = useMemo(() => {
    if (usedRemote && remote.length) return remote
    return staticProducts
  }, [remote, usedRemote])

  return {
    products,
    loading,
    error,
    source: usedRemote ? 'supabase' : 'static',
  }
}
