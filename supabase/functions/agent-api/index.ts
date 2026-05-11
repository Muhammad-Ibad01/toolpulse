/**
 * AI agent / automation API (Supabase Edge Function).
 *
 * Secrets (Dashboard → Edge Functions → Secrets):
 *   AGENT_API_SECRET   — required; send as header: x-agent-key
 *
 * Deploy: supabase functions deploy agent-api --no-verify-jwt
 * Invoke: POST .../functions/v1/agent-api  Header: x-agent-key: YOUR_SECRET
 */
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type, x-agent-key',
}

type Body = {
  action: string
  payload?: Record<string, unknown>
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: cors })
  }

  const secret = Deno.env.get('AGENT_API_SECRET')
  const key = req.headers.get('x-agent-key')
  if (!secret || key !== secret) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), {
      status: 401,
      headers: { ...cors, 'Content-Type': 'application/json' },
    })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const supabase = createClient(supabaseUrl, serviceKey)

  let body: Body
  try {
    body = await req.json()
  } catch {
    return new Response(JSON.stringify({ error: 'invalid_json' }), {
      status: 400,
      headers: { ...cors, 'Content-Type': 'application/json' },
    })
  }

  const { action, payload = {} } = body

  try {
    switch (action) {
      case 'upsert_product': {
        const row = payload as Record<string, unknown>
        const { data, error } = await supabase
          .from('products')
          .upsert(row, { onConflict: 'slug' })
          .select()
          .single()
        if (error) throw error
        return json({ ok: true, product: data })
      }
      case 'upsert_blog_post': {
        const row = payload as Record<string, unknown>
        const { data, error } = await supabase
          .from('blog_posts')
          .upsert(row, { onConflict: 'slug' })
          .select()
          .single()
        if (error) throw error
        return json({ ok: true, post: data })
      }
      case 'upsert_seo': {
        const row = payload as Record<string, unknown>
        const { data, error } = await supabase
          .from('seo_metadata')
          .upsert(row, { onConflict: 'entity_type,entity_id' })
          .select()
          .single()
        if (error) throw error
        return json({ ok: true, seo: data })
      }
      case 'upsert_affiliate_link': {
        const row = payload as Record<string, unknown>
        const { data, error } = await supabase
          .from('affiliate_links')
          .upsert(row, { onConflict: 'link_code' })
          .select()
          .single()
        if (error) throw error
        return json({ ok: true, link: data })
      }
      case 'import_products_json': {
        const rows = payload.products as Record<string, unknown>[]
        if (!Array.isArray(rows)) throw new Error('products_array_required')
        const { data, error } = await supabase.from('products').upsert(rows, {
          onConflict: 'slug',
        })
        if (error) throw error
        return json({ ok: true, count: data?.length ?? rows.length })
      }
      case 'upsert_app_settings': {
        const key = String(payload.key ?? '')
        const value = payload.value as Record<string, unknown>
        if (!key || typeof value !== 'object' || value === null) {
          throw new Error('key_and_value_object_required')
        }
        const { data, error } = await supabase
          .from('app_settings')
          .upsert({ key, value }, { onConflict: 'key' })
          .select()
          .single()
        if (error) throw error
        return json({ ok: true, row: data })
      }
      default:
        return new Response(
          JSON.stringify({
            error: 'unknown_action',
            supported: [
              'upsert_product',
              'upsert_blog_post',
              'upsert_seo',
              'upsert_affiliate_link',
              'import_products_json',
              'upsert_app_settings',
            ],
          }),
          { status: 400, headers: { ...cors, 'Content-Type': 'application/json' } },
        )
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...cors, 'Content-Type': 'application/json' },
    })
  }
})

function json(data: unknown) {
  return new Response(JSON.stringify(data), {
    headers: { ...cors, 'Content-Type': 'application/json' },
  })
}
