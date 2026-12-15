from pathlib import Path
from bs4 import BeautifulSoup
import json,re,shutil,html
p=Path('public/experience/index.html'); raw=p.read_text(encoding='utf-8'); soup=BeautifulSoup(raw,'html.parser');d=json.loads(Path('docs/experience/home-content.json').read_text(encoding='utf-8'))
def txt(sel,value):
 el=soup.select_one(sel);el.clear();el.append(value)
def put(sel,value):
 el=soup.select_one(sel);el.clear();el.append(BeautifulSoup(value,'html.parser'))
def append(sel,value):soup.select_one(sel).append(BeautifulSoup(value,'html.parser'))
def esc(v):return html.escape(str(v))
def link(url,label):return f'<a href="{esc(url)}" target="_top" data-cursor>{esc(label)}</a>'
copy=Path('docs/experience/home-copy-verbatim.txt').read_text(encoding='utf-8')
hero=re.search(r'<p className="hero-description">(.*?)</p>',copy).group(1)
about=[BeautifulSoup(x,'html.parser').get_text() for x in re.findall(r'<Reveal[^>]*><p>(.*?)</p>',copy)]
txt('title','AMSOULNESS / ASLNS — Projects & Creative Work');soup.select_one('meta[name="description"]')['content']=hero
soup.select_one('link[rel="icon"]')['href']='assets/favicon.svg';shutil.copyfile('public/favicon.svg','public/experience/assets/favicon.svg')
for name,content in [('og:title','AMSOULNESS / ASLNS — Projects & Creative Work'),('og:description',hero),('og:type','website'),('og:url','https://aslns.online/'),('og:image','https://aslns.online/experience/assets/game-of-thrones-art.jpg')]:
 el=soup.new_tag('meta',attrs={'property':name,'content':content});soup.head.append(el)
soup.head.append(soup.new_tag('link',attrs={'rel':'canonical','href':'https://aslns.online/'}))
txt('.brand-tx b','ASLNS');txt('.brand-tx i','AMSOULNESS / ASLNS');txt('.pre-jp','ASLNS');txt('.pre-meta span','AMSOULNESS / ASLNS')
labels=['Projects','Cinematic Edits','Skills','Experience']
for a,label in zip(soup.select('.nav-link'),labels):
 a.select_one('span').string=label;a.select_one('.alt').string=label
put('.h-hero','<span class="mask-line"><span>AMSOULNESS</span></span><span class="mask-line"><span>/ ASLNS.</span></span>')
txt('.hero-top .eyebrow','✦ DEVELOPER × CREATIVE EDITOR');txt('.hero-sub',hero);txt('.hero-cue>span','SCROLL TO EXPLORE ↓')
for chip,label,desc in zip(soup.select('.chip'),labels,['Things I’ve worked on.','Movie, web-series and anime edits with deliberate pacing, sound design, transitions and cinematic visual effects.','Technical × creative.','Learning by doing.']):chip.select_one('b').string=label;chip.select_one('p').string=desc
txt('.peek-cap b','ASLNS');txt('.peek-cap i','AMSOULNESS / ASLNS');soup.select_one('.peek')['aria-label']='AMSOULNESS / ASLNS';txt('.word-fb','ASLNS');txt('.hero-side span','ASLNS')
for sec,label in zip(['gate','pathways','lessons'],labels[:3]):
 txt('#'+sec+' .sec-head .k',label)
 txt('#'+sec+' .sec-head .jp','AMSOULNESS')
txt('#gate h2','Things I’ve worked on.');txt('#gate .lead','Amsoulness / ASLNS is my WhatsApp bot distribution with group moderation, media tools, scheduling, and community plugins. Link your account, get a private session, and choose where to deploy.')
txt('#gate .body','WhatsApp Automation Bot');a=soup.select_one('#gate .arrowlink');a['href']='/session';a['target']='_top';a.select_one('span').string='Connect WhatsApp ↗'
put('.gate-stats',''.join('<div>'+link(u,t)+'</div>' for u,t in [('/session/deploy','Deploy bot ↗'),('/session/plugins','Plugins ↗'),('https://github.com/amsoulness/amsoulness-md','GitHub ↗'),('/tools','SEE ALL FIVE TOOLS')]))
append('#gate .gate-copy','<details><summary>Two worlds. One mindset.</summary>'+''.join('<p class="body">'+esc(x)+'</p>' for x in about)+'<p class="body">Kerala, India<br>BCA · Expected 2027<br>Software Development · Automation · AI<br>Technology · Programming · Music · Reading</p></details>')
for card,project in zip(soup.select('.cards .card'),d['creativeProjects']):
 card.select_one('.card-lab b').string=project['title'];card.select_one('.card-lab .jp').string='DRAFT';card.select_one('.card-meta span').string=project['category']
 card.append(BeautifulSoup('<p class="body">'+esc(project['description'])+'</p><p class="k">'+esc(' · '.join(project['tags']))+'</p><p class="k">DRAFT — project imagery</p>','html.parser'))
# Existing artwork is explicitly presented as inspirations, never as client work.
append('#pathways','<h2 class="display h-sec" data-rv="up">A few things I’m into.</h2><p class="body">Films, shows, music, books and tools I keep coming back to. Pick a card if you want to find out more.</p><div class="aslns-picks"></div>')
for item in d['inspirations']:
 img=''
 if item.get('image'):
  name=Path(item['image']).name;shutil.copyfile('public/'+name,'public/experience/assets/'+name);img=f'<img src="assets/{name}" alt="{esc(item["title"])} artwork" loading="lazy" width="320" height="200">'
 append('.aslns-picks','<article>'+img+'<p class="k">'+esc(item['category'])+'</p>'+link(item['url'],item['title'])+'<p class="body">'+esc(item['subtitle'])+'</p></article>')
txt('#lessons h2','Technical × creative.');txt('#lessons .body-lg','My creative toolkit')
rows=''
for i,name in enumerate(d['skills']):
 item=d['skillDetails'][name];rows+=f'<div class="les" data-les="{min(i,4)}" data-cursor><span class="k">{i+1:02}</span><h3>{link(d["resourceLinks"][name],name)}</h3><p>{esc(item["description"])}</p><span class="t">{esc(item["category"])}</span><i class="bar"></i></div>'
put('#cur',rows)
append('#lessons','<h3>VIDEO EDITING TOOLS</h3>'+''.join('<p class="body">'+link(d['resourceLinks'][x['name']],x['name'])+' · '+esc(x['level'])+' · '+str(x['progress'])+'%</p>' for x in d['editingTools']))
txt('#eternity .eyebrow','EXPERIENCE & EDUCATION');txt('#eternity h2','Learning by doing.');txt('#eternity .body-lg',d['experiences'][0]['description'])
append('#eternity','<div class="aslns-experience">'+''.join('<article data-rv="up"><p class="k">'+esc(x['date'])+'</p><h3>'+esc(x['title'])+'</h3><strong>'+esc(x['company'])+'</strong><p class="body">'+esc(x['description'])+'</p></article>' for x in d['experiences'])+'</div>')
a=soup.select_one('#eternity .cta');a['href']='https://wa.me/'+d['WHATSAPP_NUMBER'];a['target']='_top';a.select_one('span').string='MESSAGE ON WHATSAPP ↗'
txt('.foot-brand p',"Open to conversations about software development, creative editing, collaboration and new opportunities. The fastest way to reach me is WhatsApp.")
for ul,items in zip(soup.select('.foot-grid ul'),[[('#gate','Projects'),('#pathways','Cinematic Edits'),('#lessons','Skills'),('#eternity','Experience')],[('/tools','TOOLS LAB'),('/session','SESSION'),('/session/deploy','Deploy bot ↗'),('/session/plugins','Plugins ↗'),('/our-space','OUR LITTLE SPACE ♥')],[(d['EMAIL'],'SEND AN EMAIL'),(d['GITHUB'],'GITHUB'),(d['LINKEDIN'],'LINKEDIN'),(d['INSTAGRAM'],'INSTAGRAM @FT.ASLNS')]]):
 ul.clear()
 for u,t in items:ul.append(BeautifulSoup('<li>'+ (link(u,t) if not u.startswith('#') else f'<a href="{u}" data-cursor>{t}</a>')+'</li>','html.parser'))
put('.foot-base','<span>© 2026 AMSOULNESS / ASLNS · BUILT WITH CURIOSITY & CREATIVITY ✳</span>')
append('.foot-brand','<h2 class="display">Let\'s create<br>something bold.</h2><p class="body">USEFUL TOOLS. NO EXTRA FUSS.</p><p class="body">I put five handy tools here: update a WhatsApp photo, work with images, make QR codes, try out colors, and generate passwords. Open one and give it a go.</p>')
for el in soup.select('.jp'):
 if re.search('[\u3040-\u30ff\u3400-\u9fff]',el.get_text()):el.clear()
# Content-only additions, original renderer and authored styles remain intact.
style=soup.new_tag('style');style.string='.aslns-picks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;margin-top:50px}.aslns-picks img{width:100%;height:200px;object-fit:cover}.aslns-experience{text-align:left;display:grid;grid-template-columns:1fr 1fr;gap:32px;margin:50px auto;max-width:1000px}details .body{margin-top:20px}@media(max-width:700px){.aslns-picks,.aslns-experience{grid-template-columns:1fr}}';soup.head.append(style)
out=str(soup).replace("const word = 'ASLNS'","const word = 'ASLNS'")
# No source shaders/rig changed; only brand token in comments/text too.
out=out.replace('ASLNS','ASLNS').replace('ASLNS','AMSOULNESS')
out=out.replace("const names = ['The Hidden Gate','The Sanmon','Still Gardens','Sacred Craft','Afterlight','Colophon'];","const names = ['AMSOULNESS / ASLNS','Projects','Cinematic Edits','Skills','Experience','Contact'];")
p.write_text(out,encoding='utf-8')

