import { Suspense, lazy, useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import AnalyticsScripts from './components/AnalyticsScripts'
import RequireAdmin from './pages/admin/RequireAdmin'
import AdminLayout from './pages/admin/AdminLayout'
import {
  AffiliateLinksPage,
  AffiliateSettingsPage,
  AnalyticsPage,
  AutomationDocsPage,
  BlogEditorPage,
  BlogListPage,
  CategoriesPage,
  DashboardHome,
  MediaPage,
  ProductEditorPage,
  ProductsPage,
  ReportsPage,
  SeoPage,
} from './pages/admin/adminLazy'

const PublicSite = lazy(() => import('./pages/PublicSite'))
const RedirectPage = lazy(() => import('./pages/RedirectPage'))
const LoginPage = lazy(() => import('./pages/admin/LoginPage'))
const NoAccessPage = lazy(() => import('./pages/admin/NoAccessPage'))

function PublicFallback() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-slate-50">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
    </div>
  )
}

export default function AppRoutes() {
  useEffect(() => {
    let cleanup = () => {}
    useAuthStore
      .getState()
      .initAuth()
      .then((unsub) => {
        cleanup = unsub
      })
    return () => cleanup()
  }, [])

  return (
    <>
      <AnalyticsScripts />
      <Suspense fallback={<PublicFallback />}>
        <Routes>
          <Route path="/" element={<PublicSite />} />
          <Route path="/go/:code" element={<RedirectPage />} />
          <Route path="/admin/login" element={<LoginPage />} />
          <Route path="/admin/no-access" element={<NoAccessPage />} />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminLayout />
              </RequireAdmin>
            }
          >
            <Route index element={<DashboardHome />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="products/new" element={<ProductEditorPage />} />
            <Route path="products/:id" element={<ProductEditorPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="links" element={<AffiliateLinksPage />} />
            <Route path="blog" element={<BlogListPage />} />
            <Route path="blog/new" element={<BlogEditorPage />} />
            <Route path="blog/:id" element={<BlogEditorPage />} />
            <Route path="seo" element={<SeoPage />} />
            <Route path="media" element={<MediaPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="settings" element={<AffiliateSettingsPage />} />
            <Route path="automation" element={<AutomationDocsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  )
}
