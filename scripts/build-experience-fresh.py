"""Build fresh from licensed pristine ASLNS, never from the former website markup."""
from pathlib import Path
from bs4 import BeautifulSoup
from html import escape as e
import json,re
root=Path('public/experience');raw=(root/'experience.original.html').read_text(encoding='utf-8')
for u in set(re.findall(r'https://[^\s\x22\x27<>]+\.webp',raw)):raw=raw.replace(u,'assets/'+u.split('/')[-1])
d=BeautifulSoup(raw,'html.parser');data=json.loads(Path('docs/experience/home-content.json').read_text(encoding='utf-8'))
def text(sel,value):d.select_one(sel).clear();d.select_one(sel).append(value)
def html(sel,value):d.select_one(sel).clear();d.select_one(sel).append(BeautifulSoup(value,'html.parser'))
def link(url,label):return '<a href="'+e(url)+'" target="_top">'+e(label)+'</a>'
hero='AMSOULNESS / ASLNS builds AMBIO, an Android music app, a WhatsApp automation bot, and creative web projects. Explore selected work, tools, and the creator profile.'
text('title','AMSOULNESS / ASLNS — Projects & Creative Work');d.select_one('meta[name="description"]')['content']=hero
text('.brand-tx b','ASLNS');text('.brand-tx i','AMSOULNESS / ASLNS')
html('.h-hero','<span class="mask-line"><span>Emmanuel</span></span><span class="mask-line"><span>Cherian.</span></span>');text('.hero-sub',hero)
text('.eyebrow','✦ DEVELOPER × CREATIVE EDITOR');text('.hero-side span','ASLNS');text('.word-fb','ASLNS');text('.peek-cap b','ASLNS');text('.peek-cap i','AMSOULNESS / ASLNS')
labels=['Projects','Cinematic Edits','Skills','Experience']
for a,label in zip(d.select('.nav-links a'),labels):
 for span in a.select('span'):span.string=label
for chip,label in zip(d.select('.chip'),labels):chip.select_one('b').string=label;chip.select_one('p').string=''
for sel,label in zip(['#gate','#pathways','#lessons'],labels):text(sel+' .sec-head .k',label)
text('#gate h2','Things I’ve worked on.')
text('#gate .lead','Amsoulness / ASLNS is my WhatsApp bot distribution with group moderation, media tools, scheduling, and community plugins. Link your account, get a private session, and choose where to deploy.')
text('#gate .body','WhatsApp Automation Bot')
a=d.select_one('#gate .arrowlink');a['href']='/session';a['target']='_top';a.select_one('span').string='Connect WhatsApp ↗'
html('.gate-stats',''.join('<div>'+link(u,t)+'</div>' for u,t in [('/tools','TOOLS LAB'),('/session/deploy','Deploy bot ↗'),('/session/plugins','Plugins ↗')]))
for card,item in zip(d.select('.cards .card'),data['creativeProjects']):
 card.select_one('.card-lab b').string=item['title'];card.select_one('.card-lab .jp').string='DRAFT';card.select_one('.card-meta span').string=item['category'];card.append(BeautifulSoup('<p class="body">'+e(item['description'])+'</p><p class="k">'+e(' · '.join(item['tags']))+'</p>','html.parser'))
text('#lessons h2','Technical × creative.');text('#lessons .body-lg','My creative toolkit')
rows=d.select('#cur .les')
content=[('Skills','<br>'.join(link(data['resourceLinks'][n],n)+' — '+e(data['skillDetails'][n]['description']) for n in data['skills'])),('VIDEO EDITING TOOLS','<br>'.join(link(data['resourceLinks'][x['name']],x['name'])+' — '+e(x['level'])+' · '+str(x['progress'])+'%' for x in data['editingTools'])),('A few things I’m into.','<br>'.join(link(x['url'],x['title'])+' — '+e(x['subtitle']) for x in data['inspirations'])),('Two worlds. One mindset.',"I'm Emmanuel Cherian, a BCA student at Al Azhar College of Arts and Science, affiliated with Mahatma Gandhi University, Kerala. I’m learning software development by building projects and figuring things out as I go.<br>Outside college, I edit videos as AMSOULNESS / ASLNS. I’m usually drawn to films, anime, web series and short-form edits, and I like trying new ways to tell a story."),('Beyond the code.','Kerala, India<br>BCA · Expected 2027<br>Software Development · Automation · AI<br>Technology · Programming · Music · Reading')]
for row,(title,body) in zip(rows,content):
 row.select_one('h3').clear();row.select_one('h3').string=title;row.select_one('p').clear();row.select_one('p').append(BeautifulSoup(body,'html.parser'));row.select_one('.t').string='ASLNS'
text('#eternity .eyebrow','EXPERIENCE & EDUCATION');text('#eternity h2','Learning by doing.')
html('#eternity .body-lg','<br><br>'.join(e(x['date'])+'<br>'+e(x['title'])+'<br>'+e(x['company'])+'<br>'+e(x['description']) for x in data['experiences']))
a=d.select_one('#eternity .cta');a['href']='https://wa.me/'+data['WHATSAPP_NUMBER'];a['target']='_top';a.select_one('span').string='MESSAGE ON WHATSAPP ↗'
text('.foot-brand p','Open to conversations about software development, creative editing, collaboration and new opportunities. The fastest way to reach me is WhatsApp.')
for ul,items in zip(d.select('.foot-grid ul'),[[('/#gate','Projects'),('/#pathways','Cinematic Edits'),('/#lessons','Skills'),('/#eternity','Experience')],[('/tools','TOOLS LAB'),('/session','SESSION'),('/session/deploy','Deploy'),('/session/plugins','Plugins'),('/our-space','OUR LITTLE SPACE ♥')],[(data['EMAIL'],'SEND AN EMAIL'),(data['GITHUB'],'GITHUB'),(data['LINKEDIN'],'LINKEDIN'),(data['INSTAGRAM'],'INSTAGRAM @FT.ASLNS')]]):
 ul.clear()
 for u,t in items:ul.append(BeautifulSoup('<li>'+link(u,t)+'</li>','html.parser'))
text('.foot-base','© 2026 AMSOULNESS / ASLNS · BUILT WITH CURIOSITY & CREATIVITY ✳')
for el in d.select('.jp'):
 if re.search('[\u3040-\u30ff\u3400-\u9fff]',el.get_text()):el.string='ASLNS'
for icon in d.select('link[rel="icon"]'):icon.decompose()
d.head.append(BeautifulSoup('<link rel="icon" href="assets/favicon.svg"><link rel="stylesheet" href="custom-fonts.css"><link rel="stylesheet" href="customization.css">','html.parser'))
d.head.append(BeautifulSoup('<link rel="canonical" href="https://www.aslns.online/"><meta property="og:title" content="AMSOULNESS / ASLNS — Projects & Creative Work"><meta property="og:description" content="'+e(hero)+'"><meta property="og:type" content="website"><meta property="og:url" content="https://www.aslns.online/">','html.parser'))
out=str(d).replace('ASLNS','ASLNS').replace('ASLNS','AMSOULNESS')
out=re.sub(r"const names = \[.*?\];", "const names = ['AMSOULNESS / ASLNS', 'Projects', 'Cinematic Edits', 'Skills', 'Experience', 'Contact'];",out)
out=out.replace("SECS.indexOf(document.querySelector(l.getAttribute('href')))","SECS.indexOf(l.hash && l.getAttribute('href').startsWith('#') ? document.getElementById(l.hash.slice(1)) : null)")
out=out.replace("LOW ? 1.4 : 1.8","LOW ? 1.5 : 2")
out=out.replace("queue();\n  window.__experience","queue();\n  setTimeout(() => { const target = document.getElementById(location.hash.slice(1)); if (target) target.scrollIntoView({behavior:'instant'}); }, 400);\n  window.__experience")
out=out.replace('uGrain: { value: .020 }','uGrain: { value: .006 }')
out=out.replace('color: hdr(3.6, .64, .61)', 'color: hdr(1.6, 1.48, 1.14)')
out=out.replace('color: hdr(1.72, 1.02, .94)', 'color: hdr(.58, 1.18, .98)')
out=out.replace("() => texLacquer()", "() => { const c=texLacquer(); const toned=document.createElement('canvas'); toned.width=c.map.width; toned.height=c.map.height; const ctx=toned.getContext('2d'); ctx.filter='saturate(0)'; ctx.drawImage(c.map,0,0); return {...c,map:toned}; }")
out=out.replace('0xff6a42, .52','0xd5dfce, .42').replace('0xff3a1c, 3.0','0xc6d8c4, 2.0')
out=out.replace('0x40080a','0x23483c').replace('0x780200','0x162f22').replace('emissiveIntensity: .72','emissiveIntensity: .24')
# Apply texture/Retina skill guidance to the existing renderer, not a new scene.
out=out.replace('t.anisotropy = Math.min(o.aniso || 8, maxAniso);', 't.anisotropy = Math.min(o.aniso || (LOW ? 4 : 8), maxAniso);\n  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;')
out=out.replace('const w = vpW(), h = vpH();\n  document.documentElement', 'const w = vpW(), h = vpH();\n  if (!w || !h || !renderer) return;\n  document.documentElement')
out=out.replace('renderer.setPixelRatio(Math.min(devicePixelRatio || 1, DPR_CAP) * PERF.scale);', 'const deviceScale = Math.min(devicePixelRatio || 1, DPR_CAP) * PERF.scale;\n  const maxSide = renderer.capabilities.maxTextureSize;\n  const pixelBudget = LOW ? 2200000 : 6500000;\n  const safeScale = Math.min(deviceScale, maxSide / w, maxSide / h, Math.sqrt(pixelBudget / (w * h)));\n  renderer.setPixelRatio(safeScale);')
out=out.replace('if (PERF.n >= 40 || PERF.acc > .9)', 'if (PERF.n >= 120 || PERF.acc > 2.5)')
out=out.replace('color: 0x58636a', 'color: 0x68716b').replace('color: 0x565150', 'color: 0x70665b')
out=out.replace('0x53838f, 0x060a08, .13', '0x78958e, 0x100d09, .22')
out=out.replace('0xb6dbe4, 1.22', '0xc5d7d1, 1.22')
# Original ASLNS moon-garden composition, explicitly requested as a departure from ASLNS.
garden=Path('scripts/aslns-garden.js').read_text(encoding='utf-8-sig')
out=out.replace('function buildTemple() {',garden+'\nfunction buildTemple() {')
out=out.replace("['Raising the hall', () => buildTemple()]", "['Lighting the garden', () => buildAslnsGarden()]")
out=out.replace("['Cutting the approach', () => buildShell()]", "['Opening the landscape', () => { const before=new Set(scene.children); buildShell(); scene.children.filter(o=>!before.has(o)&&o!==WORLD.sky&&o.position.z>-60).forEach(o=>{o.visible=false;}); }]")
out=out.replace("['Setting the gate', () => buildTorii()]", "['Following the water', () => {}]")
out=out.replace("['Painting the near grass', () => buildForeground()]", "['Clearing the view', () => { WORLD.fg=[]; }]")
out=out.replace("['Cutting the word', () => buildWordmark()]", "['Signing the garden', () => { WORD.glyphs=[]; }]")
out=out.replace('Raising the mountain temple','Lighting the moon garden')
out=out.replace('  updateLeaves(dt);', "  if(!REDUCE && WORLD.gardenLanterns) WORLD.gardenLanterns.forEach(l=>{l.position.y=l.userData.baseY+Math.sin(clock*.42+l.userData.phase)*.28; l.rotation.z=Math.sin(clock*.3+l.userData.phase)*.055;});\n  if(!REDUCE && WORLD.gardenRipples) WORLD.gardenRipples.forEach(r=>{const k=(clock*.16+r.userData.phase)%1;r.scale.setScalar(1+k*4);r.material.opacity=Math.sin(k*Math.PI)*.11;});\n  updateLeaves(dt);")
out=re.sub(r'const CAM = \[.*?\];', """const CAM = [
 {p:[-3,5,18],t:[1,6,-26],fov:44},
 {p:[-10,4,6],t:[2,4,-25],fov:48},
 {p:[-7,6,-5],t:[3,5,-28],fov:48},
 {p:[9,5,-8],t:[-4,6,-30],fov:48},
 {p:[10,9,-15],t:[-4,5,-30],fov:50},
 {p:[1,15,-10],t:[0,2,-30],fov:52}];""",out,flags=re.S)
out=out.replace('const geo = new THREE.IcosahedronGeometry(s[2], 2);','const geo = new THREE.IcosahedronGeometry(s[2], LOW ? 2 : 4);')
out=out.replace('const mat = new THREE.MeshStandardMaterial({ color: 0x141a1c, roughness: .46, metalness: .10 });','const mat = surface(texStone(404),[2,2],{color:0x89938a,normal:1.2,roughness:.52});')
out=out.replace('uGrain: { value: .006 }','uGrain: { value: .002 }')
out=out.replace('  updateLeaves(dt);', '  if(!REDUCE && WORLD.gardenWater) {WORLD.gardenWater.material.normalMap.offset.set(clock*.008,clock*.004); }\n  updateLeaves(dt);')
out=re.sub(r"\['Growing the maples', \(\) => \{.*?\}\],", "['Shaping the grove', () => {}],",out,flags=re.S)
out=out.replace('    buildRocks();','    // Detailed moss rock instances are placed by the garden builder.')
out=out.replace('new THREE.FogExp2(0x050a0e, 0.0168)','new THREE.FogExp2(0x07100e, 0.009)')
out=out.replace('</head>','<link rel="stylesheet" href="garden-layout.css"><link rel="stylesheet" href="photoreal-layout.css"></head>')

# Grounded forest composition replaces the synthetic sky and floating set dressing.
out=re.sub(r"\['Opening the landscape'.*?\],\n", "['Opening the landscape', () => {}],\n",out)
out=out.replace("['Hanging the moon', () => buildMoon()]", "['Balancing daylight', () => {}]")
out=re.sub(r"\['Placing the stones', \(\) => \{.*?\}\],", "['Grounding the landscape', () => {}],",out,flags=re.S)
out=out.replace('buildAtmosphere(); buildLeafFall(); buildWisps();','')
out=out.replace('WORLD.gardenWater.material.normalMap.offset.set(clock*.008,clock*.004);','WORLD.gardenWater.material.uniforms.time.value=clock*.22;')
out=out.replace('uBloom: { value: .34 }','uBloom: { value: .10 }').replace('uCA: { value: 1 }','uCA: { value: 0 }').replace('uVig: { value: 1 }','uVig: { value: .45 }').replace('uExp: { value: .62 }','uExp: { value: .65 }').replace('uSat: { value: 1.05 }','uSat: { value: .88 }')
out=re.sub(r'const CAM = \[.*?\];', """const CAM = [
 {p:[-3,3.5,7],t:[3,3,-25],fov:48},
 {p:[-5,2.8,-4],t:[3,2.6,-25],fov:48},
 {p:[-4,3,-12],t:[3,3,-28],fov:50},
 {p:[4,4,-16],t:[-4,3,-28],fov:50},
 {p:[5,5,-21],t:[-5,2,-34],fov:50},
 {p:[0,6,-20],t:[0,2,-42],fov:50}];""",out,flags=re.S)

out=out.replace('  updateLeaves(dt);','  updateForestWind(clock);\n  updateLeaves(dt);')

# Draw the completed environment while the remaining loader jobs finish.
out=out.replace("      i++;\n      const p = i / JOBS.length;", "      if (j[0] === 'Lighting the garden' && renderer && camera) { resize(); applyCamera(); renderer.setRenderTarget(null); renderer.render(scene, camera); }\n      i++;\n      const p = i / JOBS.length;")

out=out.replace('</body>', '<script src="navigation.js"></script></body>')
(root/'index.html').write_text(out,encoding='utf-8')

# A scenery-only document for the private invitation. Contains no personal content.
forest=out.replace('<script src="navigation.js"></script>','')
forest=forest.replace('initPost(); buildCards(); buildCardCloth();','initPost();')
forest=forest.replace('const CAM = [','let externalProgress=0;let externalMotion=true;\nwindow.addEventListener("message",e=>{if(e.origin===location.origin&&e.source===parent&&e.data?.type==="aslns-camera"){externalProgress=Math.max(0,Math.min(5,Number(e.data.progress)||0));externalMotion=e.data.motion!==false;}});\nconst CAM = [')
forest=forest.replace('  updateForestWind(clock);','  if(externalMotion) updateForestWind(clock);')
forest=forest.replace('RIG.prog = progressFor(scrollY);','RIG.prog = externalProgress;')
forest=forest.replace('if(!REDUCE && WORLD.gardenWater)', 'if(externalMotion && !REDUCE && WORLD.gardenWater)')
forest=forest.replace('</head>','<style>html,body{overflow:hidden!important}body>*:not(#gl):not(script){display:none!important}#gl{opacity:1!important;visibility:visible!important}</style></head>')
(root/'forest.html').write_text(forest,encoding='utf-8')
