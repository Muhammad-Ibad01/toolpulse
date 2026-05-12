import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '../../store/authStore'
import { isSupabaseConfigured } from '../../lib/supabaseClient'

function Spinner() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-950 text-slate-400">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
    </div>
  )
}

export default function LoginPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const session = useAuthStore((s) => s.session)
  const profile = useAuthStore((s) => s.profile)
  const loading = useAuthStore((s) => s.loading)
  const profileLoading = useAuthStore((s) => s.profileLoading)
  const signIn = useAuthStore((s) => s.signIn)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const from = location.state?.from?.pathname || '/admin'

  if (!isSupabaseConfigured) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-slate-950 px-6 text-center">
        <p className="text-sm text-slate-400">
          Set <code className="text-indigo-300">VITE_SUPABASE_URL</code> and{' '}
          <code className="text-indigo-300">VITE_SUPABASE_ANON_KEY</code> in{' '}
          <code className="text-indigo-300">.env</code>.
        </p>
        <Link to="/" className="mt-4 text-sm text-indigo-400 hover:underline">
          ← Home
        </Link>
      </div>
    )
  }

  if (loading || (session && profileLoading)) {
    return <Spinner />
  }

  if (session && profile?.role === 'admin') {
    return <Navigate to={from} replace />
  }

  if (session) {
    return <Navigate to="/admin/no-access" replace />
  }

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    const { error: err } = await signIn(email, password)
    setBusy(false)
    if (err) {
      setError(err.message)
      return
    }
    const { profile: p } = useAuthStore.getState()
    if (p?.role === 'admin') navigate(from, { replace: true })
    else navigate('/admin/no-access', { replace: true })
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-950 px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8 shadow-glow backdrop-blur-xl"
      >
        <h1 className="text-lg font-semibold text-white">Admin sign in</h1>
        <p className="mt-1 text-sm text-slate-400">ToolPulse control center</p>
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-400" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2.5 text-sm text-white outline-none ring-indigo-500/0 focus:ring-2"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-400" htmlFor="pw">
              Password
            </label>
            <input
              id="pw"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2.5 text-sm text-white outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          {error ? (
            <p className="text-sm text-rose-400" role="alert">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-indigo-500 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:opacity-50"
          >
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <Link
          to="/"
          className="mt-6 block text-center text-sm text-slate-500 hover:text-slate-300"
        >
          ← Back to marketing site
        </Link>
      </motion.div>
    </div>
  )
}
