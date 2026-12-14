import { lazy, Suspense, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {cards} from './experience/tool-content'
const ToolWorkbench=lazy(()=>import('./experience/ToolWorkbench'))
import PageViewCounter, {type TrackedPage} from './PageViewCounter'
import './PortfolioHome.css'
const Session = lazy(()=>import('./experience/SessionPage'))
const Deployment = lazy(()=>import('./experience/DeploymentHub'))
const Plugins = lazy(()=>import('./experience/PluginCatalog'))
const Render = lazy(()=>import('./experience/RenderDeploy'))
const Cloud = lazy(()=>import('./experience/CloudDeploy'))
function Directory(){
 const [query,setQuery]=useState('')
 return <><h2>What do you need today?</h2><p>Choose one to get started.</p><label>Search tools<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label><div className="route-list">{cards.filter(x=>(x.name+' '+x.desc).toLowerCase().includes(query.toLowerCase())).map((x,i)=><a href={'/tools/'+x.id} target="_top" key={x.id}><span className="k">0{i+1} / {x.tag}</span><h3>{x.name}</h3><p>{x.desc}</p><span aria-hidden="true">↗</span></a>)}</div></>
}
export default function ExperiencePages({path}:{path:string}){
 const frame=useRef<HTMLIFrameElement>(null)
 const [mount,setMount]=useState<HTMLElement|null>(null)
 const key=path.split('/').filter(Boolean).at(-1)||'tools'
 const page=cards.some(c=>c.id===key)?key as TrackedPage:'tools'
 const content=key==='tools'?<Directory/>:key==='session'?<Session/>:key==='deploy'?<Deployment session=""/>:key==='plugins'?<Plugins/>:key==='render'?<Render/>:key==='heroku'||key==='koyeb'?<Cloud host={key}/>:<ToolWorkbench id={key}/>
 return <main className="experience-home"><iframe ref={frame} src={key==='tools'?'/experience/tools-gemini.html':key==='session'?'/experience/session-gemini.html':key==='deploy'?'/experience/deploy-gemini.html':key==='whatsapp'?'/experience/whatsapp-updater-gemini.html':key==='image'?'/experience/image-studio-gemini.html':key==='qr'?'/experience/qr-studio-gemini.html':key==='color'?'/experience/color-lab-gemini.html':key==='password'?'/experience/password-studio-gemini.html':'/experience/'+key+'.html'} title={'ASLNS / '+key} className="experience-home-frame" onLoad={()=>{const node=frame.current?.contentDocument?.getElementById('experience-workspace');if(node){node.replaceChildren();setMount(node)}}}/>{mount&&createPortal(<Suspense fallback={<p role="status">Loading…</p>}>{content}</Suspense>,mount)}{(path.startsWith('/tools'))&&<div className="experience-home-visits"><PageViewCounter page={page}/></div>}</main>
}
