"""Refine the approved v4 composition. Preserve v4 and save a reproducible v5."""
import bpy, math, random, time, json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'scripts/render/forest-garden-v4.blend'))
scene=bpy.context.scene; random.seed(53)
prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='OPTIX';prefs.get_devices()
for d in prefs.devices:d.use=d.type=='OPTIX'
if not any(d.use for d in prefs.devices):raise RuntimeError('OptiX required')
scene.cycles.device='GPU';scene.cycles.samples=128;scene.cycles.adaptive_threshold=.015
scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.045
bpy.data.lights['Single moon key'].energy=.8
# Real distant terrain closes the empty horizon; no backdrop cards.
mat=bpy.data.materials.get('Forest soil');verts=[];faces=[]
for j in range(25):
 y=30+j*3
 for i in range(81):
  x=-100+i*2.5;r=max(0,min(1,(y-30)/24));r=r*r*(3-2*r);z=-.8+r*(3+5*math.sin(x*.021+y*.018)**2+2*math.sin(x*.057+y*.024)**2)
  verts.append((x,y,z))
for j in range(24):
 for i in range(80):
  a=j*81+i;faces.append((a,a+1,a+82,a+81))
m=bpy.data.meshes.new('Distant rolling ground');m.from_pydata(verts,[],faces);m.materials.append(mat)
uv=m.uv_layers.new(name='UVMap')
for poly in m.polygons:
 for li in poly.loop_indices:
  co=m.vertices[m.loops[li].vertex_index].co;uv.data[li].uv=(co.x/80,co.y/80)
o=bpy.data.objects.new('Distant rolling ground',m);scene.collection.objects.link(o)
for poly in m.polygons:poly.use_smooth=True
# Reuse the licensed geometry as true collection instances, varied placement.
trees=[o for o in scene.objects if o.name.startswith('Canopy tree')]
for i in range(160):
 source=trees[i%len(trees)];o=source.copy();o.name='Distant canopy';scene.collection.objects.link(o)
 x=random.uniform(-65,65);y=random.uniform(42,82);r=max(0,min(1,(y-30)/24));r=r*r*(3-2*r);o.location=(x,y,-.8+r*(3+5*math.sin(x*.021+y*.018)**2+2*math.sin(x*.057+y*.024)**2))
 o.scale*=random.uniform(.65,1.2);o.rotation_euler.z=random.uniform(-math.pi,math.pi)
# Lantern joinery and cap finials use actual geometry and existing stone/metal.
for lamp in [o for o in scene.objects if o.name.startswith('Lantern diffuser')]:
 x,y,z=lamp.location
 for offset in [-.1,0,.1]:
  bpy.ops.mesh.primitive_cube_add(size=1,location=(x+offset,y-.164,z));o=bpy.context.object;o.name='Lantern paper lattice';o.dimensions=(.012,.016,.39);o.data.materials.append(bpy.data.materials['Oxidized iron'])
 bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=8,radius=.085,location=(x,y,z+.54));o=bpy.context.object;o.name='Lantern stone finial';o.scale.z=.8;o.data.materials.append(bpy.data.materials['Weathered lantern stone'])
# Animate micro-ripple evolution in material coordinates, no painted reflection.
n=bpy.data.materials['Water IOR 1.333'].node_tree.nodes
noise=next(n for n in n if n.bl_idname=='ShaderNodeTexNoise');noise.noise_dimensions='4D'
for f,w in [(1,0),(144,.22)]:noise.inputs['W'].default_value=w;noise.inputs['W'].keyframe_insert(data_path='default_value',frame=f)
scene.render.use_motion_blur=True;scene.render.motion_blur_shutter=.35
scene.camera=bpy.data.objects['hero'];scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'scripts/render/forest-garden-v5.blend'),compress=True)
out=ROOT/'renders/forest/hero-v5';out.mkdir(parents=True,exist_ok=True)
scene.render.filepath=str(out/'frame-0001-refined.png');t=time.monotonic();bpy.ops.render.render(write_still=True)
(out/'timing.json').write_text(json.dumps({'samples':128,'seconds':round(time.monotonic()-t,2),'frame':1}))
