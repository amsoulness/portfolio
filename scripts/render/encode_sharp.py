"""Keep native 1080-line detail; crop portrait before encoding instead of upscaling 360p."""
from pathlib import Path
import json, subprocess, imageio_ffmpeg
root=Path('public'); manifest=root/'experience/film-media.json'; m=json.loads(manifest.read_text()); out=root/'experience/film/v8';out.mkdir(exist_ok=True)
for name,a in m.items():
 for key,vf in [('scrub',None),('scrubMobile','crop=864:1080')]:
  target=out/f'{name}-{key}.mp4'
  command=[imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-y','-i',str(root/a['h264'].lstrip('/'))]
  if vf: command+=['-vf',vf]
  command+=['-c:v','libx264','-preset','fast','-crf','19','-g','3','-keyint_min','3','-sc_threshold','0','-bf','0','-pix_fmt','yuv420p','-movflags','+faststart','-an',str(target)]
  subprocess.run(command,check=True)
  a[key]='/experience/film/v8/'+target.name
  print(name,key,target.stat().st_size,flush=True)
 # Preserve original full-height still on portrait displays, too.
 a['posterMobile']=a['poster']
manifest.write_text(json.dumps(m,indent=2)+'\n')
