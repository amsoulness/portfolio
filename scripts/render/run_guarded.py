"""Run preview jobs only on AC, record GPU telemetry, stop unsafe batches."""
import ctypes,subprocess,time,json,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
class Power(ctypes.Structure):
 _fields_=[('ACLineStatus',ctypes.c_byte),('BatteryFlag',ctypes.c_byte),('BatteryLifePercent',ctypes.c_byte),('SystemStatusFlag',ctypes.c_byte),('BatteryLifeTime',ctypes.c_ulong),('BatteryFullLifeTime',ctypes.c_ulong)]
def ac():
 p=Power();ctypes.windll.kernel32.GetSystemPowerStatus(ctypes.byref(p));return p.ACLineStatus==1
def gpu():
 line=subprocess.check_output(['nvidia-smi','--query-gpu=memory.used,temperature.gpu','--format=csv,noheader,nounits'],text=True).splitlines()[0]
 return tuple(map(int,line.split(',')))
if not ac():raise SystemExit('STOP: AC power required')
chapter=sys.argv[1] if len(sys.argv)>1 else 'hero'
stamp=time.strftime('%Y%m%d-%H%M%S');log=ROOT/f'renders/forest/preview-{chapter}-{stamp}.log';telemetry=ROOT/f'renders/forest/gpu-{chapter}.jsonl'
script={'v5':'refine_garden_v5.py','motion':'render_hero_motion.py','final':'render_hero_final.py','chapters':'render_remaining_chapters.py','visible':'render_chapters_visible.py'}.get(sys.argv[2] if len(sys.argv)>2 else '', 'render_previews_v4.py')
cmd=[r'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe',*([] if script=='render_chapters_visible.py' else ['-b']),'--python',str(ROOT/'scripts/render'/script),'--','--samples','128' if script in ('render_remaining_chapters.py','render_chapters_visible.py') else '48','--chapter',chapter]+sys.argv[3:]
with log.open('w') as out,telemetry.open('a') as data:
 p=subprocess.Popen(cmd,stdout=out,stderr=subprocess.STDOUT,cwd=ROOT);start=time.monotonic();hot=None;peak=0;reason=None
 while p.poll() is None:
  used,temp=gpu();peak=max(peak,used);elapsed=time.monotonic()-start
  data.write(json.dumps({'seconds':round(elapsed,1),'vram_mib':used,'temperature_c':temp})+'\n');data.flush()
  hot=(hot or time.monotonic()) if temp>85 else None
  if not ac():reason='AC power disconnected'
  elif used>6144:reason='VRAM exceeded 6 GiB'
  elif hot and time.monotonic()-hot>20:reason='GPU above 85 C for 20 seconds'
  elif elapsed>3600:reason='One-hour batch limit'
  if reason:p.terminate();p.wait();raise SystemExit('STOP: '+reason)
  time.sleep(2)
 print(json.dumps({'exit_code':p.returncode,'peak_vram_mib':peak,'wall_seconds':round(time.monotonic()-start,1),'log':str(log)}))
 sys.exit(p.returncode)
