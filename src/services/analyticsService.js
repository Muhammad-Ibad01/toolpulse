import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'

function clientOrError() {
  if (!isSupabaseConfigured || !supabase) {
    return { client: null, error: { message: 'Supabase not configured' } }
  }
  return { client: supabase, error: null }
}

export async function fetchDashboardStats() {
  const { client, error } = clientOrError()
  if (!client) return { data: null, error }
  return client.rpc('dashboard_stats')
}

export async function fetchClicksDaily(pDays = 30) {
  const { client, error } = clientOrError()
  if (!client) return { data: null, error }
  return client.rpc('dashboard_clicks_daily', { p_days: pDays })
}

export async function fetchTopProducts(limit = 8) {
  const { client, error } = clientOrError()
  if (!client) return { data: null, error }
  return client.rpc('dashboard_top_products', { p_limit: limit })
}

export async function fetchTopPages(limit = 8) {
  const { client, error } = clientOrError()
  if (!client) return { data: null, error }
  return client.rpc('dashboard_top_pages', { p_limit: limit })
}

export async function fetchClickBasedEarnings(pDays = 30) {
  const { client, error } = clientOrError()
  if (!client) return { data: null, error }
  return client.rpc('dashboard_affiliate_click_estimates', { p_days: pDays })
}

export async function fetchAffiliateDefaults() {
  const { client, error } = clientOrError()
  if (!client) return { data: null, error }
  return client.rpc('get_affiliate_defaults')
}

export async function saveAffiliateDefaults(patch) {
  const { client, error } = clientOrError()
  if (!client) return { data: null, error }
  return client.rpc('set_affiliate_defaults', { p_patch: patch })
}

export async function fetchRecentClicks(limit = 80) {
  const { client, error } = clientOrError()
  if (!client) return { data: null, error }
  return client
    .from('clicks')
    .select('id, created_at, page_path, referrer, affiliate_link_id, product_id, user_agent')
    .order('created_at', { ascending: false })
    .limit(limit)
}
