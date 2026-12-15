import {useEffect, useState} from 'react'
import './PortfolioHome.css'
export default function PortfolioHome(){
 const [hash,setHash]=useState(window.location.hash)
 useEffect(()=>{const sync=()=>setHash(window.location.hash);window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync)},[])
 return <main className="experience-home" aria-label="AMSOULNESS / ASLNS portfolio">
  <iframe src={"/experience/gemini-home.html"+hash} title="ASLNS — AMSOULNESS / ASLNS portfolio" className="experience-home-frame"/>
 </main>
}
