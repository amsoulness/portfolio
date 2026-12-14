import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, KeyRound, LockKeyhole, RotateCcw, Sparkles } from 'lucide-react'
import type { SiteTheme } from './ThemeToggle'
import './PrivateCinematic.css'

export default function PrivatePage({ theme, smoothMode }: { theme: SiteTheme; smoothMode: boolean }) {
  const sceneryRef = useRef<HTMLIFrameElement>(null)
  const passwordInputRef = useRef<HTMLInputElement>(null)
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [gateMood, setGateMood] = useState<'idle' | 'opening' | 'rejected'>('idle')

  useEffect(() => {
    document.title = 'Sealed | AMSOULNESS'
    document.querySelector('meta[name="description"]')?.setAttribute('content', 'A secured page.')
    return () => {
      document.title = 'AMSOULNESS | Emmanuel Cherian'
      document.querySelector('meta[name="description"]')?.setAttribute('content', 'The portfolio and creative lab of Emmanuel Cherian: software projects, cinematic edits, and free browser-based tools from AMSOULNESS / ASLNS.')
    }
  }, [])

  useEffect(() => {
    // Start every page load behind the gate and invalidate any previous browser session.
    fetch('/api/private-page-lock', { method: 'POST', cache: 'no-store', credentials: 'same-origin' }).catch(() => {})
  }, [])

  useEffect(() => {
    const update = () => sceneryRef.current?.contentWindow?.postMessage({ type: 'aslns-camera', motion: smoothMode, progress: 0 }, window.location.origin)
    window.addEventListener('resize', update)
    update()
    return () => window.removeEventListener('resize', update)
  }, [smoothMode])

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!password || busy) return
    setBusy(true)
    setGateMood('opening')
    setError('')
    try {
      const response = await fetch('/api/private-page-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        credentials: 'same-origin',
        body: JSON.stringify({ password }),
      })
      const result = await response.json() as { authenticated?: boolean; error?: string }
      if (!response.ok || !result.authenticated) {
        setGateMood('rejected')
        setError(response.status === 401 ? 'The key didn’t turn. Take a breath and try again.' : result.error || 'The door stayed closed this time. Please try again.')
        return
      }

      const pageResponse = await fetch('/api/private-page-render', { cache: 'no-store', credentials: 'same-origin' })
      if (!pageResponse.ok) throw new Error('Your private page couldn’t be opened. Please try again.')
      const privateDocument = await pageResponse.text()
      if (!privateDocument.trimStart().toLowerCase().startsWith('<!doctype html')) throw new Error('The private page could not be opened. Please try again.')
      await new Promise(resolve => window.setTimeout(resolve, 850))
      window.document.open()
      window.document.write(privateDocument)
      window.document.close()
    } catch (cause) {
      setGateMood('rejected')
      setError(cause instanceof Error ? cause.message : 'Couldn’t reach the lock just now. Check your connection and try again.')
    } finally {
      setBusy(false)
      setGateMood(current => current === 'opening' ? 'idle' : current)
    }
  }

  return <main className={`private-page ${theme === 'light' ? 'private-page-light' : ''} ${smoothMode ? '' : 'private-page-still'}`}>
    <iframe ref={sceneryRef} className="private-forest" src="/experience/forest.html" title="Forest atmosphere" tabIndex={-1} aria-hidden="true" />
    <div className="private-sky" aria-hidden="true"><span/><span/><span/><span/><span/><span/><i/><i/><i/></div>
    <div className="private-lock-fx" aria-hidden="true"><span>♡</span><span>✦</span><span>✧</span><span>♥</span></div>
    <header className="private-nav">
      <a href="/" className="private-brand">AMSOUL<span>NESS.</span></a>
      <a className="private-back" href="/"><ArrowLeft size={16}/> BACK TO PORTFOLIO</a>
    </header>
    <section className={`private-gate gate-${gateMood}`} aria-labelledby="private-title" aria-busy={busy}>
      <div className="private-gate-cinema" aria-hidden="true"><span className="private-cinema-halo"/><span className="private-cinema-sweep"/><i/><i/><b/></div>
      <div className="private-seal" aria-hidden="true"><i/><i/><b><LockKeyhole size={19}/></b><span>ONLY THE RIGHT KEY</span></div>
      <p className="private-eyebrow"><Sparkles size={14}/> A PRIVATE INVITATION</p>
      <h1 id="private-title">You’re invited<br/><em>to step inside.</em></h1>
      <p className="private-intro">A quiet little place is waiting to be discovered. Enter your key whenever you’re ready.</p>
      <form className="private-form" onSubmit={unlock}>
        <label htmlFor="private-password">YOUR KEY</label>
        <input ref={passwordInputRef} id="private-password" type="password" autoComplete="current-password" value={password} onChange={event => { setPassword(event.target.value); setError(''); setGateMood('idle') }} placeholder="Enter the secret key" required disabled={busy}/>
        <button type="submit" disabled={busy || !password}><span className="private-open-spark" aria-hidden="true"/><LockKeyhole size={15}/>{busy ? 'OPENING YOUR INVITATION…' : 'ACCEPT INVITATION'}</button>
      </form>
      <div className="private-gate-status" role="status" aria-live="polite">{busy && <><span aria-hidden="true"/><span>THE SEAL IS TURNING · YOUR LITTLE WORLD IS OPENING</span></>}</div>
      {error && <div className="private-error-popup" role="alert" aria-live="assertive">
        <span className="private-error-icon" aria-hidden="true"><KeyRound size={17}/></span>
        <div className="private-error-copy"><strong>THE SEAL STAYS CLOSED</strong><p>{error}</p></div>
        <button className="private-error-retry" type="button" onClick={() => { setError(''); setGateMood('idle'); passwordInputRef.current?.focus() }} aria-label="Try entering the key again"><RotateCcw size={15}/></button>
      </div>}
      <p className="private-footnote"><span/>NO CLUES. NO PREVIEW. JUST THE KEY.</p>
    </section>
    <footer className="private-footer">MADE WITH A LITTLE MAGIC <span>♥</span> AMSOULNESS</footer>
  </main>
}

