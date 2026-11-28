import { lazy, Suspense } from 'react'
import KageHome from './KageHome'
const LegacyApp = lazy(() => import('./legacy/App.original'))
export default function App() {
  return window.location.pathname === '/' ? <KageHome/> : <Suspense fallback={null}><LegacyApp/></Suspense>
}
