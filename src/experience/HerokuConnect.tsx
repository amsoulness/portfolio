import { useEffect, useRef, useState } from 'react'
const API = import.meta.env.VITE_ASLNS_API_URL || 'https://aslns-pairing-production.up.railway.app'
const STORAGE = 'aslns-heroku-verifier'

export default function HerokuConnect({ connection, onConnected }: { connection: string; onConnected: (id: string) => void }) {
  const [available, setAvailable] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const started = useRef(false), mounted = useRef(false)
  useEffect(() => {
    mounted.current = true
    if (!started.current) {
      started.current = true
      void (async () => {
        try {
          const response = await fetch(`${API}/api/cloud/heroku/oauth/config`, { signal: AbortSignal.timeout(15000) })
          const config = response.ok ? await response.json() : { available: false }
          if (mounted.current) setAvailable(config.available === true)
          const hash = new URLSearchParams(window.location.hash.slice(1))
          const ticket = hash.get('heroku_ticket')
          if (ticket || hash.has('heroku_error')) {
            window.history.replaceState({}, '', window.location.pathname + window.location.search)
            const verifier = sessionStorage.getItem(STORAGE)
            sessionStorage.removeItem(STORAGE)
            if (!ticket) throw new Error('Heroku sign-in was cancelled or could not finish. Please try again.')
            if (!verifier) throw new Error('Start the connection again in this browser.')
            if (mounted.current) setBusy(true)
            const r = await fetch(`${API}/api/cloud/heroku/oauth/ticket`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ticket, verifier }), signal: AbortSignal.timeout(20000) })
            const data = await r.json()
            if (!r.ok) throw new Error(data.error || 'Connect to Heroku again.')
            if (mounted.current) onConnected(data.id)
          }
        } catch (e) { if (mounted.current) setError(e instanceof Error ? e.message : 'Connection unavailable.') }
        finally { if (mounted.current) setBusy(false) }
      })()
    }
    return () => { mounted.current = false }
  }, [onConnected])

  async function connect() {
    setBusy(true); setError('')
    try {
      const encode = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
      const verifier = encode(crypto.getRandomValues(new Uint8Array(32)))
      const challenge = encode(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))))
      sessionStorage.setItem(STORAGE, verifier)
      const url = new URL(`${API}/api/cloud/heroku/oauth/start`)
      url.search = new URLSearchParams({ origin: window.location.origin, challenge }).toString()
      // The workspace is rendered into an iframe; authorization must leave that frame.
      window.location.assign(url.href)
    } catch { setError('Allow session storage in this browser, or use manual credentials below.'); setBusy(false) }
  }
  async function disconnect() {
    setBusy(true)
    try {
      await fetch(`${API}/api/cloud/heroku/oauth/connection`, { method: 'DELETE', headers: { Authorization: `Bearer ${connection}` }, signal: AbortSignal.timeout(15000) })
    } catch { setError('Disconnected locally. The temporary server connection expires automatically.') }
    finally { onConnected(''); setBusy(false) }
  }
  if (!available && !error) return null
  return <section aria-label="Connect Heroku"><h3>{connection ? 'Heroku connected' : 'Connect your Heroku account'}</h3>
    <p>{connection ? 'No API keys to copy. Review your bot settings before deployment.' : 'Sign in on Heroku and approve account-wide access to create your app and its update authorization. Nothing is deployed until you confirm your settings here.'}</p>
    {connection ? <><p>Deployment creates a separate update authorization valid for 30 days. It is saved privately in your app and can be revoked in Heroku Account Settings.</p><button type="button" disabled={busy} onClick={() => void disconnect()}>Disconnect</button></> : available && <button type="button" className="as-session-primary" disabled={busy} onClick={() => void connect()}>{busy ? 'Connecting…' : 'Continue with Heroku'}</button>}
    {error && <p role="alert">{error}</p>}
  </section>
}
