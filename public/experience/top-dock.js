import {createTopDockController} from './top-dock-controller.js';
const header=document.getElementById('nav');
if(header){
 const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='/experience/top-dock.css';document.head.append(sheet);
 const icons=await fetch('/experience/top-dock-icons.json').then(r=>r.json());
 const home=location.pathname==='/experience/index.html';
 const items=[['Projects',home?'#gate':'/#projects'],['Edits',home?'#pathways':'/#creative'],['Skills',home?'#lessons':'/#skills'],['Tools','/tools'],['Session','/session']];
 const host=document.createElement('div');host.className='animated-top-dock-component atd-modern site-dock';host.setAttribute('data-dock-frame','');
 host.innerHTML=`<div class="atd-modern__bar"><a class="atd-modern__brand" href="/" target="_top"><span class="atd-modern__word">ASLNS</span></a><nav class="atd-modern__dock" aria-label="Primary">${items.map(([label,href],i)=>`<a class="atd-modern__item" data-dock-item href="${href}" ${href.startsWith('/')?'target="_top"':''}><span class="atd-modern__icon" aria-hidden="true"><svg viewBox="0 0 16 16">${icons[i]}</svg></span><span>${label}</span></a>`).join('')}</nav><a class="atd-modern__cta" href="/#contact" target="_top">Contact ↗</a></div>`;
 // Keep the original header node for ASLNS's scroll lifecycle; replace its visible host only.
 header.classList.add('has-top-dock');Array.from(header.children).forEach(child=>{child.hidden=true;});header.append(host);
 const nav=host.querySelector('nav');
 const select=()=>nav.querySelectorAll('a').forEach(a=>{const href=a.getAttribute('href');const selected=href.startsWith('#')?href===location.hash:location.pathname.includes(href.slice(1))&&href!=='/';if(selected)a.setAttribute('aria-current',href.startsWith('#')?'location':'page');else a.removeAttribute('aria-current');});
 nav.addEventListener('click',event=>{const a=event.target.closest('a');if(a?.getAttribute('href')?.startsWith('#')){event.preventDefault();location.hash=a.hash;}});
 addEventListener('hashchange',select);select();
 let dispose;
 const start=()=>{dispose=createTopDockController(nav,()=>({proximity:122,spring:.19,damping:.70,widthGrowth:17,heightGrowth:16,drop:3.5,axis:'x',lockTrack:true}));};
 if(sheet.sheet)start();else sheet.addEventListener('load',start,{once:true});
 addEventListener('pagehide',()=>{dispose?.();dispose=undefined;});
 addEventListener('pageshow',event=>{if(event.persisted&&!dispose)start();});
}
