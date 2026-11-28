import {lazy,Suspense} from 'react'
import KageHome from './KageHome'
import KagePublic from './KagePublic'
const LegacyApp=lazy(()=>import('./PrivateEntry'))
const publicPaths=['/tools','/tools/whatsapp','/tools/image','/tools/qr','/tools/color','/tools/password','/session','/session/deploy','/session/plugins','/session/deploy/render','/session/deploy/koyeb','/session/deploy/heroku']
export default function App(){
 const path=window.location.pathname.replace(/\/$/,'')||'/'
 if(path==='/our-space')return <Suspense fallback={null}><LegacyApp/></Suspense>
 if(path==='/')return <KageHome/>
 if(publicPaths.includes(path))return <KagePublic path={path}/>
 return <KageHome/>
}

