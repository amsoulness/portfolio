"""Encode a completed 144-frame proof; never silently encode partial renders."""
from pathlib import Path
import subprocess, imageio_ffmpeg, sys
from PIL import Image
ROOT=Path(__file__).resolve().parents[2]
name=sys.argv[1]
if name not in ['projects','edits','skills','contact','tools','session']:raise SystemExit('Unknown chapter')
folder=ROOT/'renders/forest/chapter-finals-v6'/name
missing=[i for i in range(1,121) if not (folder/f'{i:04d}.png').exists()]
if missing:raise SystemExit(f'Incomplete render: {len(missing)} missing frames')
ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()
subprocess.run([ffmpeg,'-y','-xerror','-framerate','24','-i',str(folder/'%04d.png'),'-frames:v','120','-c:v','libx264','-preset','slow','-crf','20','-maxrate','6M','-bufsize','12M','-g','12','-keyint_min','12','-sc_threshold','0','-pix_fmt','yuv420p','-movflags','+faststart','-an',str(folder/f'{name}.mp4')],check=True)
im=Image.open(folder/'0001.png').convert('RGB');im.save(folder/'poster.webp',quality=88)

if True:
 subprocess.run([ffmpeg,'-y','-xerror','-framerate','24','-i',str(folder/'%04d.png'),'-frames:v','120','-c:v','libaom-av1','-cpu-used','6','-threads','8','-row-mt','1','-crf','28','-b:v','0','-g','24','-pix_fmt','yuv420p10le','-an',str(folder/f'{name}-av1.webm')],check=True)
 im.save(folder/'poster.avif',quality=80)

if True:
 subprocess.run([ffmpeg,'-y','-xerror','-framerate','24','-i',str(folder/'%04d.png'),'-frames:v','120','-vf','scale=960:540','-c:v','libx264','-preset','slow','-crf','22','-maxrate','2800k','-bufsize','5600k','-g','12','-keyint_min','12','-sc_threshold','0','-pix_fmt','yuv420p','-movflags','+faststart','-an',str(folder/f'{name}-mobile.mp4')],check=True)
 im.thumbnail((960,540));im.save(folder/'poster-mobile.webp',quality=85)
