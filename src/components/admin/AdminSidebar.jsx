import { NavLink } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { ADMIN_NAV } from '../../config/adminNav'

export default function AdminSidebar() {
  return (
    <aside className="hidden w-56 shrink-0 border-r border-white/10 bg-slate-950/80 lg:flex lg:flex-col">
      <div className="flex h-14 items-center gap-2 border-b border-white/10 px-4">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500 text-white">
          <Sparkles className="h-4 w-4" />
        </span>
        <span className="text-sm font-semibold text-white">Admin</span>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-2">
        {ADMIN_NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? 'bg-indigo-500/20 text-white ring-1 ring-indigo-500/30'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0 opacity-80" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3 text-[10px] text-slate-500">
        Supabase + Netlify ready
      </div>
    </aside>
  )
}
