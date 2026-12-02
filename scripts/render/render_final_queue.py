"""Serial, resumable final render queue. Safety stops are never retried."""
import argparse,ctypes,json,subprocess,sys,time
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
p=argparse.ArgumentParser();p.add_argument('--wait-pid',type=int);p.add_argument('--visible',action='store_true');o=p.parse_args()
log=ROOT/'renders/forest/final-queue.log'
def note(text):
 print(text,flush=True)
 with log.open('a',encoding='utf-8') as f:f.write(time.strftime('%Y-%m-%d %H:%M:%S')+' '+text+'\n')
if o.wait_pid:
 handle=ctypes.windll.kernel32.OpenProcess(0x00101000,False,o.wait_pid)
 if handle:
  note('Waiting for current render batch')
  while ctypes.windll.kernel32.WaitForSingleObject(handle,1000)==258:pass
  result=ctypes.c_ulong()
  ctypes.windll.kernel32.GetExitCodeProcess(handle,ctypes.byref(result))
  ctypes.windll.kernel32.CloseHandle(handle)
  if result.value:raise SystemExit("Initial guarded batch stopped; manual review required")
for chapter in ['projects','edits','skills','contact','tools','session']:
 folder=ROOT/'renders/forest/chapter-finals-v6'/chapter
 while not all((folder/f'{i:04d}.png').exists() for i in range(1,121)):
  note('Rendering '+chapter)
  result=subprocess.run([sys.executable,'scripts/render/run_guarded.py',chapter,'visible' if o.visible else 'chapters'],cwd=ROOT,text=True,capture_output=True)
  note(result.stdout.strip());note(result.stderr.strip())
  if result.returncode and 'One-hour batch limit' not in result.stderr:raise SystemExit('Safety/render stop; inspect final-queue.log')
 note('Encoding '+chapter)
 with log.open('a',encoding='utf-8') as output:
  result=subprocess.run([sys.executable,'scripts/render/encode_chapter.py',chapter],cwd=ROOT,stdout=output,stderr=subprocess.STDOUT)
 if result.returncode:raise SystemExit('Encoding failed: '+chapter)
note('All chapter renders and encodes complete. Browser verification and deployment still required.')
