import { useEffect } from 'react'

const defaultUrl = (import.meta.env.VITE_PUBLIC_SITE_URL || '').replace(/\/$/, '')

function upsertMeta(attr, key, value) {
  if (!value) return () => {}
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  const prev = el.getAttribute('content')
  el.setAttribute('content', value)
  return () => {
    if (prev == null) el.remove()
    else el.setAttribute('content', prev)
  }
}

function upsertLink(rel, href) {
  if (!href) return () => {}
  let el = document.head.querySelector(`link[rel="${rel}"]`)
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    document.head.appendChild(el)
  }
  const prev = el.getAttribute('href')
  el.setAttribute('href', href)
  return () => {
    if (prev == null) el.remove()
    else el.setAttribute('href', prev)
  }
}

/**
 * Client-side SEO updates (SPA). Netlify prerender or SSR can extend this later.
 */
export function usePageMeta({
  title,
  description,
  canonicalPath = '/',
  ogImage,
  keywords,
  noIndex = false,
}) {
  useEffect(() => {
    const cleanups = []
    const prevTitle = document.title

    if (title) document.title = title
    if (description) cleanups.push(upsertMeta('name', 'description', description))
    if (keywords) cleanups.push(upsertMeta('name', 'keywords', keywords))
    if (noIndex) cleanups.push(upsertMeta('name', 'robots', 'noindex,nofollow'))

    const path = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`
    const canonical = defaultUrl ? `${defaultUrl}${path}` : null
    if (canonical) cleanups.push(upsertLink('canonical', canonical))

    if (title) cleanups.push(upsertMeta('property', 'og:title', title))
    if (description) cleanups.push(upsertMeta('property', 'og:description', description))
    if (canonical) cleanups.push(upsertMeta('property', 'og:url', canonical))
    if (ogImage) cleanups.push(upsertMeta('property', 'og:image', ogImage))

    if (title) cleanups.push(upsertMeta('name', 'twitter:title', title))
    if (description) cleanups.push(upsertMeta('name', 'twitter:description', description))
    if (ogImage) cleanups.push(upsertMeta('name', 'twitter:image', ogImage))

    return () => {
      document.title = prevTitle
      cleanups.forEach((fn) => fn())
    }
  }, [title, description, canonicalPath, ogImage, keywords, noIndex])
}
