from pathlib import Path
import re,urllib.request,json,hashlib
root=Path('public/experience');s=(root/'experience.original.html').read_text(encoding='utf-8');manifest=[]
urls=set(re.findall(r'https://[^\s\x22\x27<>]+\.webp',s))
for rel in ['secret-pathways-assets/fonts.css','secret-pathways-assets/three.min.js']:
 url='https://threeui.com/landing-pages/'+rel;p=root/rel;p.parent.mkdir(parents=True,exist_ok=True);urllib.request.urlretrieve(url,p);manifest.append({'url':url,'path':str(p)})
for url in sorted(urls):
 p=root/'assets'/url.split('/')[-1];p.parent.mkdir(exist_ok=True);urllib.request.urlretrieve(url,p);s=s.replace(url,'assets/'+p.name);manifest.append({'url':url,'path':str(p)})
p=root/'secret-pathways-assets/fonts.css';css=p.read_text();
for rel in set(re.findall(r'url\([\x22\x27]?([^\)\x22\x27]+)',css)):
 url=urllib.request.urljoin('https://threeui.com/landing-pages/secret-pathways-assets/fonts.css',rel);dest=p.parent/rel.split('/')[-1];dest.parent.mkdir(parents=True,exist_ok=True);urllib.request.urlretrieve(url,dest);manifest.append({'url':url,'path':str(dest)});css=css.replace(rel,dest.name)
p.write_text(css,encoding='utf-8')
s=s.replace('https://ublctyddhtbgaersvxxb.supabase.co/storage/v1/object/public/threeui-media/scene-images/','/experience/assets/')
(root/'index.html').write_text(s,encoding='utf-8')
Path('docs/experience/assets.json').write_text(json.dumps(manifest,indent=2))
Path('docs/experience/source.txt').write_text('Source: https://threeui.com/landing-pages/experience.html\nSHA256: '+hashlib.sha256((root/'experience.original.html').read_bytes()).hexdigest()+'\nOriginal preserved byte-for-byte. Downloaded 2026-11-28. User confirms ThreeUI license.\nRuntime, fonts, and 14 images downloaded from original dependencies. No scene reconstruction.\n')

