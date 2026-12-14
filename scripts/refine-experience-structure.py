from pathlib import Path
from bs4 import BeautifulSoup
import copy,json
p=Path('public/experience/index.html');d=BeautifulSoup(p.read_text(encoding='utf-8'),'html.parser')
# Use ASLNS's existing gallery rather than a second custom card grid.
picks=d.select_one('.aslns-picks');template=d.select_one('.cards .card')
if picks:
 for item in picks.select('article'):
  card=copy.copy(template)
  for extra in card.select('p'):extra.decompose()
  a=item.select_one('a');card.select_one('.card-lab b').string=a.get_text();card.select_one('.card-lab .jp').string='MY PICKS';card.select_one('.card-meta span').string=item.select_one('.k').get_text()
  frame=card.select_one('.card-fr');img=item.select_one('img')
  if img:
   frame['style']='background-image:url('+img['src']+');background-size:cover'
   # Static personal artwork, distinct from the authored live scene previews.
   frame.attrs.pop('data-frame',None);card.attrs.pop('data-view',None)
  card.append(copy.copy(item.select_one('.body')));link=copy.copy(a);link['class']='arrowlink';card.append(link)
  d.select_one('.cards').append(card)
 picks.decompose()
for e in list(d.select('#pathways > h2, #pathways > p')):e.decompose()
exp=d.select_one('.aslns-experience')
if exp:
 exp['class']='cur'
 for i,row in enumerate(exp.select('article')):
  row['class']='les';row['data-les']=str(min(i,4))
# Remove the added layout CSS entirely, retaining authored ASLNS styles.
for style in d.select('style'):
 if '.aslns-picks{' in style.get_text():style.decompose()
p.write_text(str(d),encoding='utf-8')
# Adapt public documents from the newly simplified authored layout.
p=Path('scripts/build-experience-public-pages.py');s=p.read_text();s=s.replace("d.select_one('.aslns-experience').decompose()", "\n for extra in d.select('#eternity .cur'):extra.decompose()")
s=s.replace("a.clear();a.string=label", "\n  for span in a.select('span'):span.string=label")
s=s.replace("chip['href']=url;chip['target']='_top';", "")
p.write_text(s)
p=Path('vercel.json');v=json.loads(p.read_text());
for h in v['headers']:
 if h['source']=='/experience/index.html':h['source']='/experience/:page.html'
p.write_text(json.dumps(v,indent=2)+'\n')
