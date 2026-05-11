import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'

function normalizeRpcProductList(data) {
  if (data == null) return []
  if (Array.isArray(data)) return data
  if (typeof data === 'string') {
    try {
      const parsed = JSON.parse(data)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
  return []
}

/**
 * Public catalog (no raw affiliate URLs). Uses security-definer RPC.
 * @returns {Promise<{ data: object[] | null, error: Error | null }>}
 */
export async function fetchPublicProducts() {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: new Error('Supabase not configured') }
  }
  const { data, error } = await supabase.rpc('list_public_products')
  if (error) return { data: null, error }
  return { data: normalizeRpcProductList(data), error: null }
}

/**
 * Admin: full product row (requires authenticated admin session).
 */
export async function fetchProductById(id) {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: new Error('Supabase not configured') }
  }
  const { data, error } = await supabase.from('products').select('*').eq('id', id).maybeSingle()
  return { data, error }
}

/**
 * Agent-friendly bulk upsert (admin session or service role from Edge Function).
 */
export async function upsertProducts(rows, options = {}) {
  if (!isSupabaseConfigured || !supabase) {
    return { data: null, error: new Error('Supabase not configured') }
  }
  const { onConflict = 'slug' } = options
  return supabase.from('products').upsert(rows, { onConflict })
}
