"""Continuous five-second chapter paths, preserving the approved hero endpoint."""
import bpy,math,json,time,subprocess,argparse,sys
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[2]
a=argparse.ArgumentParser();a.add_argument('--chapter',required=True);a.add_argument('--samples',type=int,default=128);a.add_argument('--preview',action='store_true');a.add_argument('--frames',default='');o=a.parse_args(sys.argv[sys.argv.index('--')+1:])
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'scripts/render/forest-garden-v5.blend'))
s=bpy.context.scene;p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
for d in p.devices:d.use=d.type=='OPTIX'
if not any(d.use for d in p.devices):raise RuntimeError('OptiX required')
# position, target and lens; each home chapter begins exactly at its predecessor's end.
points=[((1.55,-13.9,2.6),(0,8,2.8),32),((-2,-6,2.2),(1,8,2.1),35),((3,0,2.5),(-2,9,2),38),((-3,3,2.8),(2,10,2),40),((0,18,3.5),(0,7,2),32)]
paths={name:(points[i],points[i+1]) for i,name in enumerate(['projects','edits','skills','contact'])}
paths['tools']=(((2,12,3.2),(-1,6,1.8),35),((2.55,13.1,3.2),(-1,6,1.8),35))
paths['session']=(((4,-9,2.3),(0,8,2.5),35),((4.55,-7.9,2.3),(0,8,2.5),35))
for name,(start,end) in paths.items():
 c=bpy.data.objects[name];c.animation_data_clear();c.data.animation_data_clear();c.rotation_mode='QUATERNION'
 keys=[(1,start),(120,end)]
 if name=='contact':keys.insert(1,(60,((0,10,5.5),(0,8,1.8),36)))
 previous=None
 for frame,(position,target,lens) in keys:
  c.location=position;q=(Vector(target)-c.location).to_track_quat('-Z','Y')
  if previous:q.make_compatible(previous)
  c.rotation_quaternion=q;previous=q.copy();c.data.lens=lens;c.data.dof.focus_distance=(Vector(target)-c.location).length
  c.keyframe_insert(data_path='location',frame=frame);c.keyframe_insert(data_path='rotation_quaternion',frame=frame);c.data.keyframe_insert(data_path='lens',frame=frame);c.data.keyframe_insert(data_path='dof.focus_distance',frame=frame)
s.camera=bpy.data.objects[o.chapter];s.cycles.device='GPU';s.cycles.samples=o.samples;s.cycles.adaptive_threshold=.025;s.render.use_persistent_data=True
s.render.resolution_x=960 if o.preview else 1920;s.render.resolution_y=540 if o.preview else 1080;s.render.image_settings.color_depth='8' if o.preview else '16';s.frame_start=1;s.frame_end=120
# Match water evolution at chapter boundaries too.
water=bpy.data.materials['Water IOR 1.333'];water.node_tree.animation_data_clear();noise=next(n for n in water.node_tree.nodes if n.bl_idname=='ShaderNodeTexNoise');phase=.22+list(paths).index(o.chapter)*(.22*120/144)
for frame,w in [(1,phase),(120,phase+.22*120/144)]:noise.inputs['W'].default_value=w;noise.inputs['W'].keyframe_insert(data_path='default_value',frame=frame)
if o.preview:
 bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/f'scripts/render/{o.chapter}-v6.blend'),compress=True)
out=ROOT/'renders/forest'/('chapter-previews-v6' if o.preview else 'chapter-finals-v6')/o.chapter;out.mkdir(parents=True,exist_ok=True)
frames=list(map(int,o.frames.split(','))) if o.frames else list(range(1,121))
for f in frames:
 dest=out/f'{f:04d}.png'
 if dest.exists():continue
 cool_start=time.monotonic()
 while int(subprocess.check_output(['nvidia-smi','--query-gpu=temperature.gpu','--format=csv,noheader,nounits'],text=True).splitlines()[0])>=78:
  if time.monotonic()-cool_start>180:raise RuntimeError('Cooling timeout; saved frames retained')
  time.sleep(3)
 s.frame_set(f);s.render.filepath=str(dest);t=time.monotonic();bpy.ops.render.render(write_still=True)
 with (out/'timings.jsonl').open('a') as log:log.write(json.dumps({'frame':f,'samples':o.samples,'seconds':round(time.monotonic()-t,2)})+'\n')
 print('FRAME',o.chapter,f,flush=True)
