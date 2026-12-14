"""Build isolated film previews; --activate requires all final media."""
from pathlib import Path
import argparse,json
from bs4 import BeautifulSoup
ROOT=Path(__file__).resolve().parents[1];base=ROOT/'public/experience'
p=argparse.ArgumentParser();p.add_argument('--activate',action='store_true');o=p.parse_args()
media=json.loads((base/'film-media.json').read_text())
if o.activate:
 for name,item in media.items():
  if not all(k in item for k in ['h264','av1','mobile']):raise SystemExit(f'Cannot activate: {name} final media missing')
output=base if o.activate else base/'film-preview';output.mkdir(exist_ok=True)
for file in base.glob('*.html'):
 if file.name=='experience.original.html':continue
 archived=ROOT/'src/legacy/photoreal-film'/(file.name+'.original.txt')
 source=archived.read_text(encoding='utf-8') if archived.exists() else file.read_text(encoding='utf-8')
 soup=BeautifulSoup(source,'html.parser')
 scene='private' if file.stem=='forest' else 'home' if file.stem=='index' else 'tools' if file.stem in ['tools','color','image','password','qr','whatsapp'] else 'session'
 soup.body['data-film-scene']=scene
 for script in list(soup.find_all('script')):
  if 'buildAslnsGarden' in script.get_text() or 'const RIG' in script.get_text() or 'three.min.js' in script.get('src',''):script.decompose()
 for node in list(soup.select('.fg,#fg-sky,#gl,#grain,#vignette,#cursor')):node.decompose()
 for link in list(soup.find_all('link')):
  if 'secret-pathways-assets/fonts.css' in link.get('href',''):link.decompose()
 for style in list(soup.find_all('style')):
  if 'body>*:not(#gl)' in style.get_text():style.decompose()
 world=soup.new_tag('div',id='film-world');world['aria-hidden']='true'
 key='hero' if scene in ['home','private'] else scene
 img=soup.new_tag('img',src=media[key]['poster'],alt='');img['fetchpriority']='high';img['srcset']=f"{media[key]['posterMobile']} 960w, {media[key]['poster']} 1920w";img['sizes']='100vw';world.append(img);soup.body.insert(0,world)
 for i,card in enumerate(soup.select('.card-fr')):
  if not card.find('img'):
   art=soup.new_tag('img',src=media[['edits','skills','contact'][i%3]]['posterMobile'],alt='');art['class']='film-card-image';art['loading']='lazy';card.insert(0,art)
 css=soup.new_tag('link',rel='stylesheet',href='/experience/film-player.css');soup.head.append(css)
 script=soup.new_tag('script',type='module',src='/experience/film-player.js');soup.body.append(script)
 if scene!='private':
  button=soup.new_tag('button',type='button');button['data-film-toggle']='';button['class']='film-toggle';button['aria-label']='Pause scene motion';button.string='✦';soup.body.append(button)
 if not o.activate:
  tag=soup.new_tag('base',href='/experience/');soup.head.insert(0,tag)
 if o.activate:
  archive=ROOT/'src/legacy/photoreal-film';archive.mkdir(parents=True,exist_ok=True)
  snapshot=archive/(file.name+'.original.txt')
  if not snapshot.exists():snapshot.write_text(file.read_text(encoding='utf-8'),encoding='utf-8')
 (output/file.name).write_text(str(soup),encoding='utf-8')
print('Built film pages at',output)
