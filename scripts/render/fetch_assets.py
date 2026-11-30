"""Fetch CC0 offline sources; deterministic manifest, checksum validation."""
import json,urllib.request,hashlib,concurrent.futures
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];base=ROOT/'scripts/render/assets';base.mkdir(parents=True,exist_ok=True)
manifest=json.loads((ROOT/'scripts/render/asset-manifest.json').read_text())
jobs=[(row['path'],row) for row in manifest]
def download(job):
 rel,m=job;p=base/rel;p.parent.mkdir(parents=True,exist_ok=True)
 if not p.exists():
  req=urllib.request.Request(m['url'],headers={'User-Agent':'ASLNS-licensed-render/1.0'});p.write_bytes(urllib.request.urlopen(req,timeout=180).read())
 assert hashlib.md5(p.read_bytes()).hexdigest()==m['md5'],rel
 return len(p.read_bytes())
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:total=sum(pool.map(download,jobs))
print('Verified',len(jobs),'assets;',round(total/1048576,1),'MiB. Offline only, not shipped to browsers.')
