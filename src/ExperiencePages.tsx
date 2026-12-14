import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {cards} from './experience/tool-content'
const ToolWorkbench=lazy(()=>import('./experience/ToolWorkbench'))
import './experience/ExperienceRouteShell.css'
import './PortfolioHome.css'
import sessionCss from './SessionPage.css?url'
import sessionMotionCss from './SessionMotion.css?url'
import sessionTypographyCss from './SessionTypography.css?url'
import deployCss from './DeploymentHub.css?url'
import renderCss from './RenderDeploy.css?url'
import cloudCss from './CloudDeploy.css?url'
import whatsappCss from './tools/WhatsAppProfileTool.css?url'
const Session = lazy(()=>import('./experience/SessionPage'))
const Deployment = lazy(()=>import('./experience/DeploymentHub'))
const Plugins = lazy(()=>import('./experience/PluginCatalog'))
const Render = lazy(()=>import('./experience/RenderDeploy'))
const Cloud = lazy(()=>import('./experience/CloudDeploy'))
function Directory(){
 const [query,setQuery]=useState('')
 return <><h2>What do you need today?</h2><p>Choose one to get started.</p><label>Search tools<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label><div className="route-list">{cards.filter(x=>(x.name+' '+x.desc).toLowerCase().includes(query.toLowerCase())).map((x,i)=><a href={'/tools/'+x.id} target="_top" key={x.id}><span className="k">0{i+1} / {x.tag}</span><h3>{x.name}</h3><p>{x.desc}</p><span aria-hidden="true">↗</span></a>)}</div></>
}
const freshRoutes:Record<string,{title:string;kicker:string;description:string;section:string;styles:string[]}>={
 session:{title:'Link your WhatsApp.',kicker:'AMSOULNESS / PRIVATE SESSION',description:'Connect your own WhatsApp account, copy the temporary session, then choose where to run your bot.',section:'Session',styles:[sessionCss,sessionMotionCss,sessionTypographyCss,deployCss]},
 deploy:{title:'Give your bot a home.',kicker:'AMSOULNESS / DEPLOYMENT',description:'Choose a host and follow the steps to deploy your Amsoulness bot.',section:'Deploy',styles:[sessionCss,sessionMotionCss,sessionTypographyCss,deployCss]},
 whatsapp:{title:'Update your WhatsApp photo.',kicker:'ASLNS / TOOLS LAB',description:'Preview the full image, link your own account, and update your profile picture.',section:'WhatsApp Profile Updater',styles:[sessionCss,sessionMotionCss,sessionTypographyCss,whatsappCss]},
}
function FreshRouteShell({route,children}:{route:{title:string;kicker:string;description:string;section:string;styles:string[]};children:import('react').ReactNode}){
 useEffect(()=>{
  const links=route.styles.map(href=>{const link=document.createElement('link');link.rel='stylesheet';link.href=href;link.dataset.aslnsRouteStyle=href;document.head.append(link);return link})
  return()=>links.forEach(link=>link.remove())
 },[route.styles])
 return <main className="fresh-route-shell">
  <header className="fresh-route-nav">
   <a className="fresh-route-brand" href="/" target="_top" aria-label="ASLNS home"><span className="fresh-route-mark">A</span><span>ASLNS<small>AMSOULNESS</small></span></a>
   <nav aria-label="Main navigation"><a href="/#projects" target="_top">Projects</a><a href="/tools" target="_top">Tools</a><a href="/session" target="_top" aria-current={route.section==='Session'?'page':undefined}>Session</a><a href="/session/deploy" target="_top" aria-current={route.section==='Deploy'?'page':undefined}>Deploy</a><a href="/session/plugins" target="_top">Plugins</a></nav>
   <a className="fresh-route-home" href="/" target="_top">Portfolio <span aria-hidden="true">↗</span></a>
  </header>
  <section className="fresh-route-heading" aria-labelledby="fresh-route-title"><p>{route.kicker}</p><h1 id="fresh-route-title">{route.title}</h1><span>{route.description}</span></section>
  <div className="fresh-route-content"><div className="as-session fresh-route-theme">{children}</div></div>
  <footer className="fresh-route-footer"><span>© AMSOULNESS / ASLNS</span><span>{route.section}</span><a href="/" target="_top">Back to portfolio ↑</a></footer>
 </main>
}
function IframeExperience({keyName:key,content}:{keyName:string;content:import('react').ReactNode}){
 const frame=useRef<HTMLIFrameElement>(null)
 const [mount,setMount]=useState<HTMLElement|null>(null)
 const stylesheetUrls = useMemo(()=>key==='session' ? [sessionCss,sessionMotionCss,sessionTypographyCss,deployCss]
  : key==='deploy' ? [sessionCss,sessionMotionCss,sessionTypographyCss,deployCss]
  : key==='render' ? [sessionCss,sessionMotionCss,sessionTypographyCss,renderCss]
  : key==='heroku'||key==='koyeb' ? [sessionCss,sessionMotionCss,sessionTypographyCss,renderCss,cloudCss]
  : key==='whatsapp' ? [sessionCss,sessionMotionCss,sessionTypographyCss,whatsappCss]
  : [],[key])
 const attachContent = useCallback(async()=>{
  const doc=frame.current?.contentDocument
  const node=doc?.getElementById('experience-workspace')
  if(!doc||!node)return
  node.replaceChildren()
  await Promise.all(stylesheetUrls.map(href=>new Promise<void>(resolve=>{
   if(doc.querySelector(`link[data-aslns-style="${href}"]`)){resolve();return}
   const link=doc.createElement('link');link.rel='stylesheet';link.href=href;link.dataset.aslnsStyle=href
   link.onload=()=>resolve();link.onerror=()=>resolve();doc.head.append(link)
  })))
  setMount(node)
 },[stylesheetUrls])
 const frameSrc=key==='session'?'/experience/session.html':key==='deploy'?'/experience/deploy.html':key==='whatsapp'?'/experience/whatsapp.html':key==='tools'?'/experience/tools-gemini.html':key==='image'?'/experience/image-studio-gemini.html':key==='qr'?'/experience/qr-studio-gemini.html':key==='color'?'/experience/color-lab-gemini.html':key==='password'?'/experience/password-studio-gemini.html':'/experience/'+key+'.html'
 return <main className="experience-home"><iframe ref={frame} src={frameSrc} title={'ASLNS / '+key} className="experience-home-frame" onLoad={()=>{setMount(null);void attachContent()}}/>{mount&&createPortal(<Suspense fallback={<p role="status">Loading…</p>}>{content}</Suspense>,mount)}</main>
}
export default function ExperiencePages({path}:{path:string}){
 const key=path.split('/').filter(Boolean).at(-1)||'tools'
 const content=key==='tools'?<Directory/>:key==='session'?<Session/>:key==='deploy'?<Deployment session=""/>:key==='plugins'?<Plugins/>:key==='render'?<Render/>:key==='heroku'||key==='koyeb'?<Cloud host={key}/>:<ToolWorkbench id={key}/>
 const freshRoute=freshRoutes[key]
 if(freshRoute)return <FreshRouteShell route={freshRoute}><Suspense fallback={<p className="fresh-route-loading" role="status">Loading {freshRoute.section.toLowerCase()}…</p>}>{content}</Suspense></FreshRouteShell>
 return <IframeExperience keyName={key} content={content}/>
}
