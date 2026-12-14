from pathlib import Path
from bs4 import BeautifulSoup
import re,json,copy
base=Path('public/experience/index.html').read_text(encoding='utf-8')
tools=[('whatsapp','WhatsApp Profile Updater','Preview the whole photo, link your account, and update your profile picture.'),('image','Image Studio','Compress, convert or resize images right in your browser.'),('qr','QR Code Studio','Make a QR code for a link, a note, an email address or Wi-Fi.'),('color','Color Lab','Try color combinations, make gradients and save a palette you like.'),('password','Password Studio','Generate passwords or passphrases on your device.')]
routes=[('tools','Tools for big ideas.','Five tools I built for things I needed: update a WhatsApp photo, work with images, make QR codes, try colors, and generate passwords.'),('session','Your bot. Your connection.','Link WhatsApp to Amsoulness in a few simple steps. Scan a QR or use your phone number. Then copy your session and deploy your bot.'),('deploy','Your bot. Anywhere.','Copy your private session from the session page, then choose how to deploy.'),('plugins','Plugins for your bot.','Copy an install command and send it to your bot from your owner account.')]+[(x[0],x[1],x[2]) for x in tools]+[(x,'Deploy on '+x.title()+'.','Connect GitHub. Configure your bot. Watch it go live.' if x=='render' else 'Configure once. Launch your bot. Rebuild from WhatsApp.') for x in ['render','koyeb','heroku']]
links=[('/tools','Tools Lab'),('/session','Session'),('/session/deploy','Deploy'),('/session/plugins','Plugins')]
for key,title,desc in routes:
 d=BeautifulSoup(base,'html.parser');d.title.string=title+' | ASLNS'
 d.select_one('meta[name="description"]')['content']=desc
 d.select_one('.h-hero').clear();d.select_one('.h-hero').append(BeautifulSoup('<span class="mask-line"><span>'+title+'</span></span>','html.parser'))
 d.select_one('.hero-sub').string=desc
 d.select_one('.hero-top .eyebrow').string='AMSOULNESS / ASLNS'
 for a,(url,label) in zip(d.select('nav a'),links):
  a['href']=url;a['target']='_top';
  for span in a.select('span'):span.string=label
 for chip,(url,label) in zip(d.select('.chip'),links):
  chip.select_one('b').string=label;chip.select_one('p').string=''
 # ASLNS gate chapter becomes a workspace; no former page shell is mounted.
 d.select_one('#gate .sec-head .k').string=title
 d.select_one('#gate .gate-grid').clear()
 d.select_one('#gate .gate-grid')['class']='workspace-chapter'
 d.select_one('#gate .workspace-chapter').append(BeautifulSoup('<div id="experience-workspace" class="experience-workspace" aria-label="'+title+'"><p role="status">Loading…</p></div>','html.parser'))
 d.select_one('#pathways .sec-head .k').string='TOOLS LAB'
 for e in list(d.select('#pathways > .aslns-picks, #pathways > h2, #pathways > p')):e.decompose()
 card=d.select_one('#pathways .cards .card');template=copy.copy(card);d.select_one('#pathways .cards').clear()
 for index,(ident,name,text) in enumerate(tools):
  c=copy.copy(template);c['data-view']=str(index%3);c.select_one('.card-lab b').string=name;c.select_one('.card-lab .jp').string='ASLNS';c.select_one('.card-meta span').string='TOOLS LAB';c.select_one('.card-meta').select('span')[-1].string=f'{index+1:02d} / 05'
  for p in c.select('p'):p.decompose()
  c.append(BeautifulSoup('<p class="body">'+text+'</p><a class="arrowlink" href="/tools/'+ident+'" target="_top">Open '+name+' ↗</a>','html.parser'))
  d.select_one('#pathways .cards').append(c)
 d.select_one('#lessons h2').string='Your next step.';d.select_one('#lessons .body-lg').string='Give your bot a home.';d.select_one('#lessons .sec-head .k').string='SESSION / DEPLOY / PLUGINS'
 cur=d.select_one('#cur');cur.clear()
 for i,(url,label) in enumerate(links):cur.append(BeautifulSoup('<a class="les" data-les="'+str(i)+'" href="'+url+'" target="_top"><span class="k">0'+str(i+1)+'</span><h3>'+label+'</h3><span class="t">AMSOULNESS / ASLNS ↗</span><i class="bar"></i></a>','html.parser'))
 for e in list(d.select('#lessons > h3, #lessons > p')):e.decompose()
 d.select_one('#eternity h2').string="Let's create something bold."
 d.select_one('#eternity .body-lg').string='Open to conversations about software development, creative editing, collaboration and new opportunities. The fastest way to reach me is WhatsApp.'
 d.select_one('#eternity .eyebrow').string='LET’S CONNECT';
 for extra in d.select('#eternity .cur'):extra.decompose()
 for a in d.select('a[href^="#"]'):
  if a['href'] not in ['#hero','#gate','#pathways','#lessons','#eternity','#']:a['href']='/'+a['href'];a['target']='_top'
 route='/tools/'+key if key in [x[0] for x in tools] else '/session/deploy/'+key if key in ['render','koyeb','heroku'] else '/session/'+key if key in ['deploy','plugins'] else '/'+key
 d.select_one('link[rel="canonical"]')['href']='https://www.aslns.online'+route
 d.select_one('meta[property="og:url"]')['content']='https://www.aslns.online'+route
 d.select_one('meta[property="og:title"]')['content']=title+' | ASLNS'
 d.select_one('meta[property="og:description"]')['content']=desc
 d.head.append(BeautifulSoup('<link rel="stylesheet" href="workbench.css"><link rel="stylesheet" href="photoreal-layout.css">','html.parser'))
 # Mount target becomes ready after the authored document has loaded.
 output=str(d).replace("const names = ['Emmanuel Cherian', 'Projects', 'Cinematic Edits', 'Skills', 'Experience', 'Contact'];","const names = ['Introduction', 'Workspace', 'Tools Lab', 'Next steps', 'Connect', 'Contact'];")
 Path('public/experience/'+key+'.html').write_text(output,encoding='utf-8')
Path('docs/experience/public-routes.json').write_text(json.dumps(routes,indent=2),encoding='utf-8')
