import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useAuthStore } from '../../store/authStore'

export default function MediaPage() {
  const user = useAuthStore((s) => s.session?.user)
  const [rows, setRows] = useState([])
  const [msg, setMsg] = useState('')
  const [uploading, setUploading] = useState(false)

  async function load() {
    const { data, error } = await supabase
      .from('media')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100)
    if (error) setMsg(error.message)
    else setRows(data ?? [])
  }

  useEffect(() => {
    load()
  }, [])

  async function onFile(e) {
    const file = e.target.files?.[0]
    if (!file || !user) return
    setUploading(true)
    setMsg('')
    const path = `${user.id}/${Date.now()}-${file.name.replace(/[^\w.-]+/g, '_')}`
    const { data, error } = await supabase.storage.from('media').upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    })
    if (error) {
      setMsg(error.message)
      setUploading(false)
      e.target.value = ''
      return
    }
    const { data: pub } = supabase.storage.from('media').getPublicUrl(data.path)
    const { error: dbErr } = await supabase.from('media').insert({
      bucket: 'media',
      path: data.path,
      public_url: pub.publicUrl,
      alt_text: file.name,
      mime_type: file.type,
      bytes: file.size,
      created_by: user.id,
    })
    if (dbErr) setMsg(dbErr.message)
    await load()
    setUploading(false)
    e.target.value = ''
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Media</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Uploads go to the <code className="text-xs">media</code> Supabase Storage bucket.
        </p>
      </div>
      {msg ? (
        <p className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-2 text-sm text-rose-700 dark:text-rose-200">
          {msg}
        </p>
      ) : null}
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50">
        <input type="file" className="hidden" onChange={onFile} disabled={uploading} />
        {uploading ? 'Uploading…' : 'Upload file'}
      </label>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((m) => (
          <a
            key={m.id}
            href={m.public_url}
            target="_blank"
            rel="noreferrer"
            className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900/80"
          >
            {m.mime_type?.startsWith('image/') ? (
              <img src={m.public_url} alt={m.alt_text ?? ''} className="h-36 w-full object-cover" />
            ) : (
              <div className="flex h-36 items-center justify-center text-xs text-slate-500">
                {m.mime_type}
              </div>
            )}
            <div className="p-3 text-xs text-slate-600 dark:text-slate-300">
              <div className="truncate font-mono">{m.public_url}</div>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
