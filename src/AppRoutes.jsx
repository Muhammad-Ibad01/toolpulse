import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import AnalyticsScripts from './components/AnalyticsScripts'
import PublicSite from './pages/PublicSite'
import RedirectPage from './pages/RedirectPage'
import RequireAdmin from './pages/admin/RequireAdmin'
import AdminLayout from './pages/admin/AdminLayout'
import LoginPage from './pages/admin/LoginPage'
import NoAccessPage from './pages/admin/NoAccessPage'
import DashboardHome from './pages/admin/DashboardHome'
import ProductsPage from './pages/admin/ProductsPage'
import ProductEditorPage from './pages/admin/ProductEditorPage'
import CategoriesPage from './pages/admin/CategoriesPage'
import AffiliateLinksPage from './pages/admin/AffiliateLinksPage'
import BlogListPage from './pages/admin/BlogListPage'
import BlogEditorPage from './pages/admin/BlogEditorPage'
import SeoPage from './pages/admin/SeoPage'
import MediaPage from './pages/admin/MediaPage'
import AnalyticsPage from './pages/admin/AnalyticsPage'
import ReportsPage from './pages/admin/ReportsPage'
import AutomationDocsPage from './pages/admin/AutomationDocsPage'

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
          <Route path="automation" element={<AutomationDocsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
