import { Link } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

export default function NoAccessPage() {
  const signOut = useAuthStore((s) => s.signOut)

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-slate-950 px-6 text-center">
      <h1 className="text-xl font-semibold text-white">No admin access</h1>
      <p className="mt-2 max-w-md text-sm text-slate-400">
        Your account is signed in but does not have the{' '}
        <span className="text-slate-200">admin</span> role. Ask the project owner
        to run:{' '}
        <code className="rounded bg-slate-800 px-1 py-0.5 text-xs text-indigo-200">
          update profiles set role = &apos;admin&apos; where id = &apos;…&apos;;
        </code>
      </p>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={() => signOut()}
          className="rounded-xl border border-white/15 px-4 py-2 text-sm text-white hover:bg-white/5"
        >
          Sign out
        </button>
        <Link
          to="/"
          className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900"
        >
          Back to site
        </Link>
      </div>
    </div>
  )
}
