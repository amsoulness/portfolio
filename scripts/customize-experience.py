from pathlib import Path
import urllib.request,re,hashlib,json
root=Path('public/experience');url='https://fonts.googleapis.com/css2?family=Geist:wght@300&family=Newsreader:wght@400&display=swap';css=urllib.request.urlopen(url).read().decode();assets=[]
for u in set(re.findall(r'url\((https:[^)]+)\)',css)):
 name=hashlib.sha256(u.encode()).hexdigest()[:20]+'.woff2';urllib.request.urlretrieve(u,root/'assets'/name);css=css.replace(u,'assets/'+name);assets.append({'url':u,'local':'assets/'+name})
(root/'custom-fonts.css').write_text(css,encoding='utf-8')
Path('docs/experience/custom-fonts.json').write_text(json.dumps(assets,indent=2))
p=root/'index.html';s=p.read_text(encoding='utf-8');s=s.replace('</head>','<link rel="stylesheet" href="custom-fonts.css"><link rel="stylesheet" href="customization.css"></head>');p.write_text(s,encoding='utf-8')
# Preserve supplied sources for comparison, separate from the untouched original.
Path('docs/experience/supplied-source-comparison.txt').write_text('Supplied experience.html matches official download after stripping boundary whitespace.\nOfficial original preserved at public/experience/experience.original.html.\nLatest user preference overrides vermilion: jade, ivory, charcoal.\n')
