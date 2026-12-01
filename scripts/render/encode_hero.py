"""Encode a completed 144-frame proof; never silently encode partial renders."""
from pathlib import Path
import subprocess, imageio_ffmpeg, sys
from PIL import Image
ROOT=Path(__file__).resolve().parents[2];folder=ROOT/'renders/forest'/('hero-final' if '--final' in sys.argv else 'hero-motion-proof')
missing=[i for i in range(1,145) if not (folder/f'{i:04d}.png').exists()]
if missing:raise SystemExit(f'Incomplete render: {len(missing)} missing frames')
ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()
subprocess.run([ffmpeg,'-y','-framerate','24','-i',str(folder/'%04d.png'),'-frames:v','144','-c:v','libx264','-preset','slow','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart','-an',str(folder/('hero.mp4' if '--final' in sys.argv else 'hero-motion-proof.mp4'))],check=True)
im=Image.open(folder/'0001.png').convert('RGB');im.save(folder/'poster.webp',quality=88)

if '--final' in sys.argv:
 subprocess.run([ffmpeg,'-y','-framerate','24','-i',str(folder/'%04d.png'),'-frames:v','144','-c:v','libaom-av1','-cpu-used','6','-crf','28','-b:v','0','-g','24','-pix_fmt','yuv420p','-an',str(folder/'hero-av1.webm')],check=True)
 im.save(folder/'poster.avif',quality=80)
