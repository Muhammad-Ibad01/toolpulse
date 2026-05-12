import process from 'node:process'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

function resolveSiteUrlForHtml(mode) {
  const fileEnv = loadEnv(mode, process.cwd(), '')
  const raw =
    process.env.VITE_PUBLIC_SITE_URL ||
    fileEnv.VITE_PUBLIC_SITE_URL ||
    process.env.URL ||
    'http://localhost:5173'
  return String(raw).trim().replace(/\/$/, '')
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const siteUrl = resolveSiteUrlForHtml(mode)

  return {
    plugins: [
      react(),
      {
        name: 'inject-public-site-url-html',
        transformIndexHtml(html) {
          return html.replaceAll('%SITE_URL%', siteUrl)
        },
      },
    ],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/recharts')) return 'recharts'
            if (id.includes('node_modules/framer-motion')) return 'framer-motion'
            if (id.includes('node_modules/@tiptap')) return 'tiptap'
            if (id.includes('node_modules/@supabase')) return 'supabase'
          },
        },
      },
    },
  }
})
