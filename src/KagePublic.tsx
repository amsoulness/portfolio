import { lazy, Suspense, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {cards} from './kage/tool-content'
const ToolWorkbench=lazy(()=>import('./kage/ToolWorkbench'))
import PageViewCounter, {type TrackedPage} from './PageViewCounter'
import './KageHome.css'
const Session = lazy(()=>import('./kage/SessionPage'))
const Deployment = lazy(()=>import('./kage/DeploymentHub'))
const Plugins = lazy(()=>import('./kage/PluginCatalog'))
const Render = lazy(()=>import('./kage/RenderDeploy'))
const Cloud = lazy(()=>import('./kage/CloudDeploy'))
function Directory(){
 const [query,setQuery]=useState('')
 return <><h2>What do you need today?</h2><p>Choose one to get started.</p><label>Search tools<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label><div className="route-list">{cards.filter(x=>(x.name+' '+x.desc).toLowerCase().includes(query.toLowerCase())).map((x,i)=><a href={'/tools/'+x.id} target="_top" key={x.id}><span className="k">0{i+1} / {x.tag}</span><h3>{x.name}</h3><p>{x.desc}</p><span aria-hidden="true">↗</span></a>)}</div></>
}
export default function KagePublic({path}:{path:string}){
 const frame=useRef<HTMLIFrameElement>(null)
 const [mount,setMount]=useState<HTMLElement|null>(null)
 const key=path.split('/').filter(Boolean).at(-1)||'tools'
 const page=cards.some(c=>c.id===key)?key as TrackedPage:'tools'
 const content=key==='tools'?<Directory/>:key==='session'?<Session/>:key==='deploy'?<Deployment session=""/>:key==='plugins'?<Plugins/>:key==='render'?<Render/>:key==='heroku'||key==='koyeb'?<Cloud host={key}/>:<ToolWorkbench id={key}/>
 return <main className="kage-home"><iframe ref={frame} src={key==='tools'?'/kage/tools-gemini.html':key==='session'?'/kage/session-gemini.html':key==='deploy'?'/kage/deploy-gemini.html':key==='whatsapp'?'/kage/whatsapp-updater-gemini.html':key==='image'?'/kage/image-studio-gemini.html':key==='qr'?'/kage/qr-studio-gemini.html':key==='color'?'/kage/color-lab-gemini.html':key==='password'?'/kage/password-studio-gemini.html':'/kage/'+key+'.html'} title={'ASLNS / '+key} className="kage-home-frame" onLoad={()=>{const node=frame.current?.contentDocument?.getElementById('kage-workspace');if(node){node.replaceChildren();setMount(node)}}}/>{mount&&createPortal(<Suspense fallback={<p role="status">Loading…</p>}>{content}</Suspense>,mount)}{(path.startsWith('/tools'))&&<div className="kage-home-visits"><PageViewCounter page={page}/></div>}</main>
}
