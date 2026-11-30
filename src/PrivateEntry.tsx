import {useState} from 'react'
import PrivatePage from './PrivatePage'
export default function PrivateEntry(){
 const [motion,setMotion]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches)
 return <><PrivatePage theme="dark" smoothMode={motion}/><button className="private-motion-toggle" type="button" onClick={()=>setMotion(v=>!v)} aria-pressed={motion} aria-label={motion?'Pause scenery motion':'Enable scenery motion'}>{motion?'◉':'◌'}</button></>
}
