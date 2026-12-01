"""Six-second motion proof from the approved camera path; not final quality."""
import bpy,time,json,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'scripts/render/forest-garden-v5.blend'))
s=bpy.context.scene;p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
for d in p.devices:d.use=d.type=='OPTIX'
if not any(d.use for d in p.devices):raise RuntimeError('OptiX required')
s.cycles.device='GPU';s.cycles.samples=32;s.cycles.adaptive_threshold=.03;s.render.use_persistent_data=True
s.render.resolution_x=960;s.render.resolution_y=540;s.render.image_settings.color_depth='8';s.camera=bpy.data.objects['hero']
out=ROOT/'renders/forest/hero-motion-proof';out.mkdir(parents=True,exist_ok=True)
def cool():
 started=time.monotonic()
 while True:
  temp=int(subprocess.check_output(['nvidia-smi','--query-gpu=temperature.gpu','--format=csv,noheader,nounits'],text=True).splitlines()[0])
  if temp<78:return
  if time.monotonic()-started>180:raise RuntimeError('GPU did not cool; checkpoint preserved')
  print('COOLING',temp,flush=True);time.sleep(3)
for frame in range(1,145):
 cool()
 path=out/f'{frame:04d}.png'
 if path.exists():continue
 s.frame_set(frame);s.render.filepath=str(path);t=time.monotonic();bpy.ops.render.render(write_still=True)
 with (out/'timings.jsonl').open('a') as f:f.write(json.dumps({'frame':frame,'seconds':round(time.monotonic()-t,2)})+'\n')
 print('FRAME',frame,flush=True)
