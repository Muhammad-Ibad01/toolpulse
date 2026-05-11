import { supabase, isSupabaseConfigured } from '../lib/supabaseClient'

/**
 * Record outbound click then return destination URL (for client-side redirect).
 * Duplicate bursts are dropped server-side in `track_click` (same link + user agent within ~5s).
 */
export async function trackOutboundAndResolveUrl(linkCode, pagePath = '/') {
  if (!isSupabaseConfigured || !supabase || !linkCode) {
    return { destinationUrl: null, error: 'not_configured' }
  }

  const { data: target, error: tErr } = await supabase.rpc(
    'get_redirect_target',
    { p_link_code: linkCode },
  )
  if (tErr || !target?.destination_url) {
    return { destinationUrl: null, error: tErr?.message ?? 'not_found' }
  }

  const { error: cErr } = await supabase.rpc('track_click', {
    p_link_code: linkCode,
    p_page_path: pagePath,
    p_referrer: typeof document !== 'undefined' ? document.referrer || null : null,
    p_user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
    p_meta: {},
  })
  if (cErr) {
    return { destinationUrl: target.destination_url, error: cErr.message }
  }

  return { destinationUrl: target.destination_url, error: null }
}
