import {useEffect, useState} from 'react'
import PageViewCounter from './PageViewCounter'
import './PortfolioHome.css'
export default function PortfolioHome(){
 const [hash,setHash]=useState(window.location.hash)
 useEffect(()=>{const sync=()=>setHash(window.location.hash);window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync)},[])
 return <main className="experience-home" aria-label="Emmanuel Cherian portfolio">
  <iframe src={"/experience/gemini-home.html"+hash} title="ASLNS — Emmanuel Cherian portfolio" className="experience-home-frame"/>
  <div className="experience-home-visits"><PageViewCounter page="portfolio"/></div>
 </main>
}
