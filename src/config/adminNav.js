import {
  BarChart3,
  BookOpen,
  FolderTree,
  ImageIcon,
  LayoutDashboard,
  LineChart,
  Link2,
  Package,
  Percent,
  Search,
  Wrench,
} from 'lucide-react'

export const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/links', label: 'Affiliate links', icon: Link2 },
  { to: '/admin/blog', label: 'Blog', icon: BookOpen },
  { to: '/admin/seo', label: 'SEO', icon: Search },
  { to: '/admin/media', label: 'Media', icon: ImageIcon },
  { to: '/admin/analytics', label: 'Analytics', icon: LineChart },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { to: '/admin/settings', label: 'Affiliate settings', icon: Percent },
  { to: '/admin/automation', label: 'Automation API', icon: Wrench },
]
