if __import__('pathlib').Path('src/legacy/App.original.tsx').exists():
 raise SystemExit('Legacy archive already exists; refusing to overwrite it.')
from pathlib import Path
import re,json
p=Path('src/App.tsx');s=p.read_text(encoding='utf-8');s=re.sub(r"(['\"])\./",r'\1../',s);Path('src/legacy').mkdir(exist_ok=True);p.rename('src/legacy/App.original.tsx');Path('src/legacy/App.original.tsx').write_text(s,encoding='utf-8')
p.write_text('''import { lazy, Suspense } from 'react'
import PortfolioHome from './PortfolioHome'
const LegacyApp = lazy(() => import('./legacy/App.original'))
export default function App() {
  return window.location.pathname === '/' ? <PortfolioHome/> : <Suspense fallback={null}><LegacyApp/></Suspense>
}
''',encoding='utf-8')
v=Path('vercel.json');d=json.loads(v.read_text());d['headers'].append({'source':'/experience/index.html','headers':[{'key':'X-Frame-Options','value':'SAMEORIGIN'}]});v.write_text(json.dumps(d,indent=2)+'\n')
