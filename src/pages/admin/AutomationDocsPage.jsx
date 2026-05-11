export default function AutomationDocsPage() {
  const fnBase = 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/agent-api'

  return (
    <div className="max-w-3xl space-y-4 text-slate-700 dark:text-slate-200">
      <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Automation & AI agents</h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Edge Function <code className="text-xs">agent-api</code> accepts POST JSON with{' '}
        <code className="text-xs">action</code> and <code className="text-xs">payload</code>. Protect with secret header{' '}
        <code className="text-xs">x-agent-key</code> (set <code className="text-xs">AGENT_API_SECRET</code> in Supabase
        secrets).
      </p>
      <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 text-xs text-slate-200">
{`curl -X POST '${fnBase}' \\
  -H 'Content-Type: application/json' \\
  -H 'x-agent-key: YOUR_AGENT_API_SECRET' \\
  -d '{
    "action": "upsert_product",
    "payload": {
      "slug": "new-tool",
      "title": "New Tool",
      "published": false,
      "price_numeric": 49,
      "commission_percent": 25,
      "estimated_monthly_sales": 10
    }
  }'`}
      </pre>
      <p className="text-sm text-slate-600 dark:text-slate-400">Supported actions:</p>
      <ul className="list-disc text-sm text-slate-700 dark:text-slate-300">
        <li>
          <code>upsert_product</code> — row matching <code>products</code> columns
        </li>
        <li>
          <code>upsert_blog_post</code> — <code>blog_posts</code> (content JSON)
        </li>
        <li>
          <code>upsert_seo</code> — <code>seo_metadata</code>
        </li>
        <li>
          <code>upsert_affiliate_link</code> — <code>affiliate_links</code>
        </li>
        <li>
          <code>import_products_json</code> — payload <code>{`{ "products": [ {...}, ... ] }`}</code>
        </li>
        <li>
          <code>upsert_app_settings</code> — payload{' '}
          <code>{`{ "key": "affiliate_defaults", "value": { "conversion_rate": 0.02 } }`}</code> (global funnel
          assumptions)
        </li>
      </ul>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        For production, restrict CORS origins and rotate secrets. Prefer calling from a trusted worker, not a public
        browser.
      </p>
    </div>
  )
}
