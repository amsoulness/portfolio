// Keep public route links out of the embedded document.
document.addEventListener('click', event => {
  const link = event.target.closest?.('a[href]');
  if (!link) return;
  const href = link.getAttribute('href');
  if (href.startsWith('/')) link.target = '_top';
});
addEventListener('hashchange', () => {
  const target = document.getElementById(location.hash.slice(1));
  if (target) target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});

// The chapter tiles are navigation controls for touch and keyboard too.
document.querySelectorAll('[data-chip]').forEach((chip,index)=>{
 const ids=['gate','pathways','lessons','eternity'];
 chip.setAttribute('role','link');chip.tabIndex=0;
 const go=()=>document.getElementById(ids[index])?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 chip.addEventListener('click',go);chip.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}});
});

import('./top-dock.js').catch(error => console.warn('Dock unavailable; original navigation retained.', error));
