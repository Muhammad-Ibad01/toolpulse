import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { format } from 'date-fns'

export default function BlogListPage() {
  const [rows, setRows] = useState([])

  useEffect(() => {
    let c = false
    ;(async () => {
      const { data } = await supabase
        .from('blog_posts')
        .select('id, slug, title, status, published_at, updated_at')
        .order('updated_at', { ascending: false })
      if (!c) setRows(data ?? [])
    })()
    return () => {
      c = true
    }
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Blog</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Draft / publish workflow with rich JSON content.
          </p>
        </div>
        <Link
          to="/admin/blog/new"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          New post
        </Link>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-white/10 dark:bg-slate-900/80">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/10">
            {rows.map((r) => (
              <tr key={r.id} className="text-slate-700 dark:text-slate-200">
                <td className="px-4 py-3">
                  <Link
                    to={`/admin/blog/${r.id}`}
                    className="font-medium text-indigo-600 hover:underline dark:text-indigo-300"
                  >
                    {r.title}
                  </Link>
                  <div className="text-xs text-slate-500">{r.slug}</div>
                </td>
                <td className="px-4 py-3 text-xs uppercase">{r.status}</td>
                <td className="px-4 py-3 text-xs text-slate-500">
                  {r.updated_at ? format(new Date(r.updated_at), 'MMM d, yyyy') : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
