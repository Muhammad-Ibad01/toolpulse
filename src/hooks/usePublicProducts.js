import { useEffect, useMemo, useState } from 'react'
import { products as staticProducts } from '../data/siteContent'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'

function mapRow(p) {
  const code = p.affiliate_link_code
  return {
    id: p.slug,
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

  useEffect(() => {
    let cancelled = false
    async function run() {
      if (!isSupabaseConfigured || !supabase) {
        setLoading(false)
        return
      }
      const { data, error } = await supabase.rpc('list_public_products')
      if (cancelled) return
      if (error) {
        console.warn('[usePublicProducts]', error.message)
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

  return { products, loading, source: usedRemote ? 'supabase' : 'static' }
}
