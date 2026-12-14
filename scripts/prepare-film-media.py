"""Prepare film delivery without changing active pages until every render is ready."""
from pathlib import Path
import argparse, json, shutil
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--preview',action='store_true');args=p.parse_args()
chapters=['hero','projects','edits','skills','contact','tools','session']
out=ROOT/'public/experience/film/v6';out.mkdir(parents=True,exist_ok=True)
manifest={}
for name in chapters:
 source=ROOT/'renders/forest'/('hero-final' if name=='hero' else f'chapter-finals-v6/{name}')
 prefix='hero' if name=='hero' else name
 paths={key:source/file for key,file in {'h264':f'{prefix}.mp4','av1':f'{prefix}-av1.webm','mobile':f'{prefix}-mobile.mp4'}.items()}
 if not args.preview and any(not x.exists() for x in paths.values()):raise SystemExit(f'Not ready: {name} video exports missing; active pages untouched')
 first=source/'0001.png'
 if not first.exists():raise SystemExit(f'Missing approved first frame: {first}')
 image=Image.open(first).convert('RGB')
 image.save(out/f'{name}-poster.webp',quality=86,method=6)
 image.resize((960,540),Image.Resampling.LANCZOS).save(out/f'{name}-poster-mobile.webp',quality=82,method=6)
 item={'duration':6 if name=='hero' else 5,'poster':f'/experience/film/v6/{name}-poster.webp','posterMobile':f'/experience/film/v6/{name}-poster-mobile.webp'}
 for key,path in paths.items():
  if path.exists():shutil.copy2(path,out/path.name);item[key]=f'/experience/film/v6/{path.name}'
 manifest[name]=item
(ROOT/'public/experience/film-media.json').write_text(json.dumps(manifest,indent=2)+'\n')
print('Prepared',len(manifest),'chapters; preview =',args.preview)
