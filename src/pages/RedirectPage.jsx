import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { trackOutboundAndResolveUrl } from '../services/tracking'

export default function RedirectPage() {
  const { code } = useParams()
  const navigate = useNavigate()
  const [message, setMessage] = useState('Forwarding you to the partner…')

  useEffect(() => {
    if (!code) {
      navigate('/', { replace: true })
      return
    }
    const path = window.location.pathname
    trackOutboundAndResolveUrl(decodeURIComponent(code), path).then(
      ({ destinationUrl, error }) => {
        if (destinationUrl) {
          window.location.href = destinationUrl
        } else {
          setMessage(error === 'not_configured' ? 'Tracking not configured.' : 'Link not found.')
          setTimeout(() => navigate('/', { replace: true }), 2200)
        }
      },
    )
  }, [code, navigate])

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-slate-950 px-6 text-center text-slate-200">
      <div className="h-10 w-10 animate-pulse rounded-full bg-indigo-500/40" />
      <p className="mt-6 max-w-sm text-sm text-slate-400">{message}</p>
    </div>
  )
}
