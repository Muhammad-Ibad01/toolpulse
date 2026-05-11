import { useEffect } from 'react'

/**
 * Injects GA4 + Microsoft Clarity when env vars are set (Netlify/Vercel).
 * Measurement IDs are public; never put secrets here.
 */
export default function AnalyticsScripts() {
  useEffect(() => {
    const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID
    const clarityId = import.meta.env.VITE_CLARITY_PROJECT_ID

    if (gaId) {
      const s1 = document.createElement('script')
      s1.async = true
      s1.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`
      document.head.appendChild(s1)
      const s2 = document.createElement('script')
      s2.innerHTML = `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${gaId}');
      `
      document.head.appendChild(s2)
    }

    if (clarityId) {
      const c = document.createElement('script')
      c.innerHTML = `
        (function(c,l,a,r,i,t,y){
          c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window, document, "clarity", "script", "${clarityId}");
      `
      document.head.appendChild(c)
    }
  }, [])

  return null
}
