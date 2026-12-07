/** Bounded, pointer-reactive fireflies and ripples, independent of video decoding. */
export async function mountEffects(root, allowed) {
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');canvas.style.pointerEvents='none';root.append(canvas);
 const ctx=canvas.getContext('2d',{alpha:true});
 if(!ctx){canvas.remove();return {chapter(){},enabled(){},dispose(){}};}
 const fine=matchMedia('(pointer:fine)').matches;
 const count=fine?90:22, sparks=[],rings=[];
 const glow=document.createElement('canvas');glow.width=glow.height=32;
 const g=glow.getContext('2d');
 if(g){const gradient=g.createRadialGradient(16,16,0,16,16,16);gradient.addColorStop(0,'rgba(255,244,208,1)');gradient.addColorStop(.18,'rgba(245,211,145,.7)');gradient.addColorStop(1,'rgba(245,211,145,0)');g.fillStyle=gradient;g.fillRect(0,0,32,32);}
 let w=innerWidth,h=innerHeight,active=true,disposed=false,raf=0,last=0,emission=0;
 let pointer={x:.5,y:.5},current={x:.5,y:.5},inside=false;
 const leaves=Array.from({length:fine?14:5},(_,i)=>({x:(i*.618)%1,y:(i*.381)%1,phase:i*2.399,size:3+i%4}));
 const particles=Array.from({length:count},(_,i)=>({x:((i*73.31)%100)/100,y:((i*39.73)%100)/100,r:.6+(i%4)*.35,phase:i*2.399}));
 function resize(){w=innerWidth;h=innerHeight;const d=Math.min(devicePixelRatio,1.5);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);}
 function position(e){
  let x=e.clientX,y=e.clientY;
  try{if(e.currentTarget===parent&&parent!==window){const box=frameElement.getBoundingClientRect();x=(x-box.left)*w/box.width;y=(y-box.top)*h/box.height;}}catch{}
  return {x,y};
 }
 function move(e){
  if(!fine||e.pointerType==='touch')return;
  const p=position(e),dx=p.x-pointer.x*w,dy=p.y-pointer.y*h,distance=Math.hypot(dx,dy);
  const wasInside=inside;inside=p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h;
  pointer={x:p.x/w,y:p.y/h};
  const now=performance.now();
  if(!inside||!wasInside||!active||!allowed()||document.hidden||now-emission<16||distance<2)return;
  emission=now;
  const n=Math.min(5,Math.ceil(distance/12));
  for(let i=0;i<n;i++){
   if(sparks.length>=90)sparks.shift();
   const age=1.1+Math.random()*.7;
   sparks.push({x:p.x-dx*i/n,y:p.y-dy*i/n,vx:(Math.random()-.5)*28-dx*.12,vy:-12-Math.random()*25-dy*.12,life:age,max:age,r:1+Math.random()*1.7,phase:Math.random()*6.28});
  }
 }
 function press(e){if(!fine||e.pointerType==='touch'||e.button!==0||!active||!allowed()||document.hidden)return;const p=position(e);if(p.x<0||p.x>w||p.y<0||p.y>h)return;while(rings.length>3)rings.shift();for(let i=0;i<2;i++)rings.push({x:p.x,y:p.y,age:-i*.12});}
 function reset(){pointer={x:.5,y:.5};inside=false;}
 const sources=[window];try{if(parent!==window&&parent.location.origin===location.origin)sources.push(parent);}catch{}
 for(const source of sources){source.addEventListener('pointermove',move,{passive:true});source.addEventListener('pointerdown',press,{passive:true});source.addEventListener('pointerleave',reset);source.addEventListener('blur',reset);}
 function tick(time){
  raf=0;if(disposed||!active||!allowed()||document.hidden)return;
  current.x+=(pointer.x-current.x)*.075;current.y+=(pointer.y-current.y)*.075;
  if(fine)root.style.transform=`translate3d(${(current.x-.5)*-16}px,${(current.y-.5)*-12}px,0) scale(1.025)`;
  if(time-last>33){
   const dt=Math.min((time-last)/1000,.06);last=time;ctx.clearRect(0,0,w,h);const t=time*.001;
   // Soft light pools live on the existing canvas, not another full-screen layer.
   if(g){
    for(let i=0;i<3;i++){
     const lx=w*(.18+i*.32)+Math.sin(t*.13+i*2)*35,ly=h*(.25+i*.22)+Math.cos(t*.17+i)*24;
     const size=Math.min(w,h)*(.32+i*.04);
     ctx.globalAlpha=.06+.025*Math.sin(t*.45+i);ctx.drawImage(glow,lx-size/2,ly-size/2,size,size);
    }
    if(fine&&inside){const size=260;ctx.globalAlpha=.10;ctx.drawImage(glow,current.x*w-size/2,current.y*h-size/2,size,size);}
   }
   for(const leaf of leaves){
    const x=(leaf.x*w+t*(8+leaf.size)+Math.sin(t*.4+leaf.phase)*30)%(w+40)-20;
    const y=(leaf.y*h+t*(5+leaf.size*.5)+Math.cos(t*.5+leaf.phase)*20)%(h+40)-20;
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t*.6+leaf.phase)*.8+leaf.phase);
    ctx.scale(Math.max(.15,Math.abs(Math.cos(t*.65+leaf.phase))),1);
    ctx.globalAlpha=.32;ctx.fillStyle=leaf.size%2?'#c8b17a':'#a5c6a0';
    ctx.beginPath();ctx.moveTo(-leaf.size,0);ctx.quadraticCurveTo(0,-leaf.size*.65,leaf.size,0);ctx.quadraticCurveTo(0,leaf.size*.65,-leaf.size,0);ctx.fill();ctx.restore();
   }
   for(const p of particles){
    let x=(p.x*w+Math.sin(t*.18+p.phase)*22+w)%w;
    let y=(p.y*h-t*(2+p.r)+h*100)%h;
    const dx=x-pointer.x*w,dy=y-pointer.y*h,d=Math.hypot(dx,dy),near=fine&&inside?Math.max(0,1-d/160):0;
    if(d>0&&near){x+=(dx/d*26-dy/d*12)*near;y+=(dy/d*26+dx/d*12)*near;}
    ctx.globalAlpha=.28+.32*(.5+.5*Math.sin(t*.7+p.phase))+near*.3;ctx.fillStyle='#e6ddae';
    if(g){const halo=10+p.r*5+near*8;ctx.drawImage(glow,x-halo/2,y-halo/2,halo,halo);}
    ctx.beginPath();ctx.arc(x,y,p.r+near*.7,0,Math.PI*2);ctx.fill();
   }
   for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.life-=dt;if(p.life<=0){sparks.splice(i,1);continue;}p.x+=(p.vx+Math.sin(t*2+p.phase)*9)*dt;p.y+=p.vy*dt;p.vx*=Math.exp(-dt*1.4);const fade=p.life/p.max;ctx.globalAlpha=fade*.65;if(g)ctx.drawImage(glow,p.x-p.r*5,p.y-p.r*5,p.r*10,p.r*10);ctx.fillStyle='#fff3d1';ctx.beginPath();ctx.arc(p.x,p.y,p.r*fade*.6,0,Math.PI*2);ctx.fill();}
   for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.age+=dt;if(r.age>1){rings.splice(i,1);continue;}if(r.age<0)continue;ctx.globalAlpha=(1-r.age)*.24;ctx.strokeStyle='#f4dab0';ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(r.x,r.y,10+r.age*60,5+r.age*30,0,0,Math.PI*2);ctx.stroke();}
   ctx.globalAlpha=1;
  }
  raf=requestAnimationFrame(tick);
 }
 function enabled(value){active=value;canvas.hidden=!value;if(!value){root.style.transform='';sparks.length=rings.length=0;ctx.clearRect(0,0,w,h);cancelAnimationFrame(raf);raf=0;}else if(!raf&&!disposed){last=performance.now();raf=requestAnimationFrame(tick);}}
 addEventListener('resize',resize,{passive:true});resize();raf=requestAnimationFrame(tick);
 return {chapter(){},enabled,dispose(){disposed=true;cancelAnimationFrame(raf);removeEventListener('resize',resize);for(const source of sources){source.removeEventListener('pointermove',move);source.removeEventListener('pointerdown',press);source.removeEventListener('pointerleave',reset);source.removeEventListener('blur',reset);}root.style.transform='';canvas.remove();}};
}
