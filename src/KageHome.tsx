import PageViewCounter from './PageViewCounter'
import './KageHome.css'
export default function KageHome(){
 return <main className="kage-home" aria-label="Emmanuel Cherian portfolio">
  <iframe src="/kage/index.html" title="ASLNS — Emmanuel Cherian portfolio" className="kage-home-frame"/>
  <div className="kage-home-visits"><PageViewCounter page="portfolio"/></div>
 </main>
}
