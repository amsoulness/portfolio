from pathlib import Path
import json,subprocess,imageio_ffmpeg
root=Path('public');m=json.loads((root/'experience/film-media.json').read_text());out=root/'experience/film/v7';out.mkdir(exist_ok=True)
for name,a in m.items():
 for key,width,quality in [('scrub',1280,24),('scrubMobile',640,26)]:
  target=out/f'{name}-{key}.mp4'
  subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-v','error','-y','-i',str(root/a['h264'].lstrip('/')),'-vf',f'scale={width}:-2','-c:v','libx264','-preset','fast','-crf',str(quality),'-g','1','-bf','0','-pix_fmt','yuv420p','-movflags','+faststart','-an',str(target)],check=True)
  a[key]='/experience/film/v7/'+target.name
 print(name,'ready',flush=True)
(root/'experience/film-media.json').write_text(json.dumps(m,indent=2)+'\n')
