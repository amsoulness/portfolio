/** Lightweight particles and pointer parallax, independent of video decoding. */
export async function mountEffects(root, allowed) {
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');root.append(canvas);
 const ctx=canvas.getContext('2d',{alpha:true});
 const fine=matchMedia('(pointer:fine)').matches;
 const count=fine?44:14;
 let w=innerWidth,h=innerHeight,active=true,disposed=false,raf=0,last=0;
 let pointer={x:.5,y:.5},current={x:.5,y:.5};
 const particles=Array.from({length:count},(_,i)=>({x:((i*73.31)%100)/100,y:((i*39.73)%100)/100,r:.6+(i%4)*.35,phase:i*2.399}));
 function resize(){w=innerWidth;h=innerHeight;const d=Math.min(devicePixelRatio,1.5);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);}
 function move(e){if(fine){pointer.x=e.clientX/innerWidth;pointer.y=e.clientY/innerHeight;}}
 function reset(){pointer={x:.5,y:.5};}
 const sources=[window];try{if(parent!==window&&parent.location.origin===location.origin)sources.push(parent);}catch{}
 for(const source of sources){source.addEventListener('pointermove',move,{passive:true});source.addEventListener('pointerleave',reset);}
 function tick(time){
  raf=0;if(disposed||!active||!allowed()||document.hidden)return;
  current.x+=(pointer.x-current.x)*.075;current.y+=(pointer.y-current.y)*.075;
  if(fine)root.style.transform=`translate3d(${(current.x-.5)*-16}px,${(current.y-.5)*-12}px,0) scale(1.025)`;
  if(time-last>33){
   last=time;ctx.clearRect(0,0,w,h);const t=time*.001;
   for(const p of particles){
    let x=(p.x*w+Math.sin(t*.18+p.phase)*22+w)%w;
    let y=(p.y*h-t*(2+p.r)+h*100)%h;
    const dx=x-pointer.x*w,dy=y-pointer.y*h,d=Math.hypot(dx,dy);
    if(fine&&d<130&&d>0){const push=(1-d/130)*20;x+=dx/d*push;y+=dy/d*push;}
    ctx.globalAlpha=.18+.25*(.5+.5*Math.sin(t*.7+p.phase));ctx.fillStyle='#e6ddae';
    ctx.beginPath();ctx.arc(x,y,p.r,0,Math.PI*2);ctx.fill();
   }
  }
  raf=requestAnimationFrame(tick);
 }
 function enabled(value){active=value;canvas.hidden=!value;if(!value){root.style.transform='';cancelAnimationFrame(raf);raf=0;}else if(!raf&&!disposed)raf=requestAnimationFrame(tick);}
 addEventListener('resize',resize,{passive:true});resize();raf=requestAnimationFrame(tick);
 return {chapter(){},enabled,dispose(){disposed=true;cancelAnimationFrame(raf);removeEventListener('resize',resize);for(const source of sources){source.removeEventListener('pointermove',move);source.removeEventListener('pointerleave',reset);}root.style.transform='';canvas.remove();}};
}
