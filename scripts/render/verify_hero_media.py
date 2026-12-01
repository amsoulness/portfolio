"""Decode every frame and report actual delivery sizes after encoding."""
from pathlib import Path
import json,subprocess,imageio_ffmpeg
ROOT=Path(__file__).resolve().parents[2];p=ROOT/'renders/forest/hero-final';ff=imageio_ffmpeg.get_ffmpeg_exe();report={}
for name in ['hero.mp4','hero-av1.webm','hero-mobile.mp4']:
 r=subprocess.run([ff,'-v','error','-xerror','-i',str(p/name),'-f','null','-','-progress','pipe:1','-nostats'],capture_output=True,text=True,check=True)
 frames=[int(x.split('=')[1]) for x in r.stdout.splitlines() if x.startswith('frame=')]
 if not frames or frames[-1]!=144:raise RuntimeError(f'{name}: wrong frame count {frames}')
 report[name]={'frames':frames[-1],'bytes':(p/name).stat().st_size,'decode':'passed'}
for name in ['poster.webp','poster.avif','poster-mobile.webp']:report[name]={'bytes':(p/name).stat().st_size}
(p/'delivery-report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
