import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { isSupabaseConfigured } from '../../lib/supabaseClient'

function Spinner() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-950 text-slate-400">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
    </div>
  )
}

export default function RequireAdmin({ children }) {
  const location = useLocation()
  const session = useAuthStore((s) => s.session)
  const profile = useAuthStore((s) => s.profile)
  const loading = useAuthStore((s) => s.loading)
  const profileLoading = useAuthStore((s) => s.profileLoading)

  if (!isSupabaseConfigured) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />
  }

  if (loading) return <Spinner />

  if (!session) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />
  }

  if (profileLoading) return <Spinner />

  if (!profile || profile.role !== 'admin') {
    return <Navigate to="/admin/no-access" replace />
  }

  return children
}
