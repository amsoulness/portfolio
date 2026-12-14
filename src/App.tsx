import {lazy,Suspense} from 'react'
import PortfolioHome from './PortfolioHome'
import ExperiencePages from './ExperiencePages'
const LegacyApp=lazy(()=>import('./PrivateEntry'))
const publicPaths=['/tools','/tools/whatsapp','/tools/image','/tools/qr','/tools/color','/tools/password','/session','/session/deploy','/session/plugins','/session/deploy/render','/session/deploy/koyeb','/session/deploy/heroku']
export default function App(){
 const raw=window.location.pathname.replace(/\/$/,'')||'/'
 const path=raw==='/deploy'?'/session/deploy':raw==='/plugins'?'/session/plugins':raw
 if(path==='/our-space')return <Suspense fallback={null}><LegacyApp/></Suspense>
 if(path==='/')return <PortfolioHome/>
 if(publicPaths.includes(path))return <ExperiencePages path={path}/>
 return <PortfolioHome/>
}

