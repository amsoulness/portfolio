import {useEffect, useState} from 'react'
import PageViewCounter from './PageViewCounter'
import './KageHome.css'
export default function KageHome(){
 const [hash,setHash]=useState(window.location.hash)
 useEffect(()=>{const sync=()=>setHash(window.location.hash);window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync)},[])
 return <main className="kage-home" aria-label="Emmanuel Cherian portfolio">
  <iframe src={"/kage/index.html"+({"#projects":"#gate","#skills":"#lessons","#about":"#lessons","#experience":"#eternity","#contact":"#foot","#creative":"#pathways"}[hash]||hash)} title="ASLNS — Emmanuel Cherian portfolio" className="kage-home-frame"/>
  <div className="kage-home-visits"><PageViewCounter page="portfolio"/></div>
 </main>
}
