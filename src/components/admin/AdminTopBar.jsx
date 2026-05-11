import { Link } from 'react-router-dom'
import { Menu, Moon, Sun } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

export default function AdminTopBar({ onMenu }) {
  const signOut = useAuthStore((s) => s.signOut)
  const profile = useAuthStore((s) => s.profile)
  const theme = useAuthStore((s) => s.theme)
  const setTheme = useAuthStore((s) => s.setTheme)

  return (
    <header className="flex h-14 items-center justify-between gap-3 border-b border-white/10 bg-slate-950/90 px-3 backdrop-blur lg:px-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="rounded-lg p-2 text-slate-300 hover:bg-white/5 lg:hidden"
          onClick={onMenu}
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="truncate text-xs text-slate-500 lg:text-sm">
          Signed in as{' '}
          <span className="font-medium text-slate-300">
            {profile?.full_name || 'Admin'}
          </span>
        </span>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </button>
        <Link
          to="/"
          className="hidden rounded-lg px-2 py-1.5 text-xs font-medium text-slate-400 hover:text-white sm:block"
        >
          View site
        </Link>
        <button
          type="button"
          onClick={() => signOut()}
          className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/5"
        >
          Sign out
        </button>
      </div>
    </header>
  )
}
