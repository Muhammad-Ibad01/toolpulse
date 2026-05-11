import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import { useAuthStore } from '../../store/authStore'
import { toSlug } from '../../utils/slug'
import TiptapEditor from '../../components/admin/TiptapEditor'

export default function BlogEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const session = useAuthStore((s) => s.session)
  const isNew = id === 'new'

  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [status, setStatus] = useState('draft')
  const [featuredImage, setFeaturedImage] = useState('')
  const [content, setContent] = useState({})
  const [categoryId, setCategoryId] = useState('')
  const [categories, setCategories] = useState([])
  const [msg, setMsg] = useState('')
  const [editorKey, setEditorKey] = useState(0)

  useEffect(() => {
    supabase.from('categories').select('id, name').then(({ data }) => setCategories(data ?? []))
  }, [])

  useEffect(() => {
    if (isNew) return
    let c = false
    ;(async () => {
      const { data: post, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('id', id)
        .maybeSingle()
      if (c || error || !post) return
      setTitle(post.title)
      setSlug(post.slug)
      setExcerpt(post.excerpt ?? '')
      setStatus(post.status)
      setFeaturedImage(post.featured_image_url ?? '')
      setContent(post.content && typeof post.content === 'object' ? post.content : {})
      const { data: j } = await supabase
        .from('blog_post_categories')
        .select('category_id')
        .eq('post_id', id)
        .maybeSingle()
      if (j?.category_id) setCategoryId(j.category_id)
      setEditorKey((k) => k + 1)
    })()
    return () => {
      c = true
    }
  }, [id, isNew])

  async function save() {
    setMsg('')
    const row = {
      slug: slug.trim() || toSlug(title),
      title: title.trim(),
      excerpt: excerpt || null,
      content,
      status,
      featured_image_url: featuredImage || null,
      author_id: session?.user?.id ?? null,
      published_at: status === 'published' ? new Date().toISOString() : null,
    }

    let pid = id
    if (isNew) {
      const { data, error } = await supabase.from('blog_posts').insert(row).select('id').single()
      if (error) {
        setMsg(error.message)
        return
      }
      pid = data.id
    } else {
      const { error } = await supabase.from('blog_posts').update(row).eq('id', id)
      if (error) {
        setMsg(error.message)
        return
      }
    }

    await supabase.from('blog_post_categories').delete().eq('post_id', pid)
    if (categoryId) {
      await supabase.from('blog_post_categories').insert({
        post_id: pid,
        category_id: categoryId,
      })
    }

    if (isNew) navigate(`/admin/blog/${pid}`, { replace: true })
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
          {isNew ? 'New blog post' : 'Edit post'}
        </h1>
        <Link to="/admin/blog" className="text-sm text-indigo-600 hover:underline dark:text-indigo-300">
          ← All posts
        </Link>
      </div>
      {msg ? (
        <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-sm text-rose-700 dark:text-rose-200">
          {msg}
        </p>
      ) : null}
      <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-white/10 dark:bg-slate-900/80">
        <label className="block text-sm">
          <span className="font-medium">Title</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
          />
        </label>
        <label className="block text-sm">
          <span className="font-medium">Slug</span>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
          />
        </label>
        <label className="block text-sm">
          <span className="font-medium">Excerpt</span>
          <textarea
            rows={3}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
          />
        </label>
        <label className="block text-sm">
          <span className="font-medium">Featured image URL</span>
          <input
            value={featuredImage}
            onChange={(e) => setFeaturedImage(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
          />
        </label>
        <label className="block text-sm">
          <span className="font-medium">Category</span>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
          >
            <option value="">—</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="font-medium">Status</span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-white/10 dark:bg-slate-950 dark:text-white"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>
        <div>
          <span className="text-sm font-medium">Body</span>
          <div className="mt-2">
            <TiptapEditor key={editorKey} value={content} onChange={setContent} />
          </div>
        </div>
        <button
          type="button"
          onClick={save}
          disabled={!title.trim()}
          className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          Save
        </button>
      </div>
    </div>
  )
}
