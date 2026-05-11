import { Suspense, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import AdminSidebar from '../../components/admin/AdminSidebar'
import AdminTopBar from '../../components/admin/AdminTopBar'
import SeoHead from '../../components/seo/SeoHead'
import { ADMIN_NAV } from '../../config/adminNav'
import { useAuthStore } from '../../store/authStore'

function AdminRouteFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
    </div>
  )
}

export default function AdminLayout() {
  const [mobileNav, setMobileNav] = useState(false)
  const theme = useAuthStore((s) => s.theme)

  return (
    <div
      className={`min-h-dvh bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100 ${theme === 'dark' ? 'dark' : ''}`}
    >
      <SeoHead
        title="Admin — ToolPulse"
        description="Affiliate catalog, analytics, and content management."
        canonicalPath="/admin"
        noIndex
      />
      <div className="flex min-h-dvh">
        <AdminSidebar />
        <AnimatePresence>
          {mobileNav ? (
            <motion.nav
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              className="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-white/10 bg-slate-950 shadow-2xl lg:hidden"
            >
              <div className="flex h-14 items-center justify-between border-b border-white/10 px-3">
                <span className="text-sm font-semibold text-white">Menu</span>
                <button
                  type="button"
                  className="rounded-lg p-2 text-slate-400 hover:bg-white/5"
                  onClick={() => setMobileNav(false)}
                >
                  ✕
                </button>
              </div>
              <div className="flex-1 space-y-0.5 overflow-y-auto p-2">
                {ADMIN_NAV.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setMobileNav(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium ${
                        isActive
                          ? 'bg-indigo-500/20 text-white'
                          : 'text-slate-400 hover:bg-white/5 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {label}
                  </NavLink>
                ))}
              </div>
            </motion.nav>
          ) : null}
        </AnimatePresence>
        <div className="flex min-w-0 flex-1 flex-col">
          <AdminTopBar onMenu={() => setMobileNav(true)} />
          <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
            <Suspense fallback={<AdminRouteFallback />}>
              <Outlet />
            </Suspense>
          </div>
        </div>
      </div>
      {mobileNav ? (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setMobileNav(false)}
        />
      ) : null}
    </div>
  )
}
