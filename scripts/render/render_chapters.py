"""Build ASLNS garden and render a first Cycles frame; no website mutations.
blender -b --python scripts/render/render_chapters.py -- --samples 96
"""
import bpy, math, random, json, argparse, sys
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'renders/forest'; OUT.mkdir(parents=True,exist_ok=True)
args=argparse.ArgumentParser();args.add_argument('--samples',type=int,default=96);args.add_argument('--width',type=int,default=1920)
opts=args.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
random.seed(31)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=opts.samples
scene.cycles.use_denoising=True;scene.cycles.adaptive_threshold=.025
prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='OPTIX';prefs.get_devices()
for d in prefs.devices:d.use=d.type=='OPTIX'
if not any(d.use for d in prefs.devices):raise RuntimeError('OptiX GPU unavailable; refusing silent CPU fallback')
scene.cycles.device='GPU';scene.cycles.max_bounces=10;scene.cycles.transmission_bounces=8
scene.render.resolution_x=opts.width;scene.render.resolution_y=round(opts.width*9/16);scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGB';scene.render.image_settings.color_depth='16'
scene.view_settings.view_transform='AgX';scene.view_settings.exposure=1

def material(name,color,rough=.7,metal=0):
 m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;return m

def pbr(name,prefix,tint,scale):
 m=material(name,tint);n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF')
 uv=n.new('ShaderNodeTexCoord');mapping=n.new('ShaderNodeMapping');mapping.inputs['Scale'].default_value=(scale,scale,scale);l.new(uv.outputs['UV'],mapping.inputs['Vector'])
 for suffix,slot in [('Diffuse','Base Color'),('Rough','Roughness'),('nor_gl','Normal')]:
  t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(str(ROOT/f'public/experience/assets/pbr/{prefix}-{suffix}.jpg'),check_existing=True);l.new(mapping.outputs['Vector'],t.inputs['Vector'])
  if suffix!='Diffuse':t.image.colorspace_settings.name='Non-Color'
  if suffix=='nor_gl':
   normal=n.new('ShaderNodeNormalMap');normal.inputs['Strength'].default_value=.55;l.new(t.outputs['Color'],normal.inputs['Color']);l.new(normal.outputs['Normal'],p.inputs[slot])
  elif suffix=='Diffuse':
   mix=n.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1;mix.inputs[2].default_value=(*tint,1);l.new(t.outputs['Color'],mix.inputs[1]);l.new(mix.outputs[0],p.inputs[slot])
  else:l.new(t.outputs['Color'],p.inputs[slot])
 return m
wood=pbr('Weathered vermilion timber','wood',(.5,.075,.035),1.4)
earth=pbr('Forest soil','ground',(.52,.58,.42),20)
metal=material('Oxidized iron',(.035,.029,.023),.48,.72)
stone=material('Weathered lantern stone',(.16,.18,.145),.9)
# Physical bump and tonal variation on authored stone, not painted lighting.
n=stone.node_tree.nodes;l=stone.node_tree.links;p=n.get('Principled BSDF');noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=45;noise.inputs['Detail'].default_value=4
bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.25;bump.inputs['Distance'].default_value=.025;l.new(noise.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],p.inputs['Normal'])

def cube(name,loc,scale,mat,bevel=.025):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(mat)
 if bevel:mod=o.modifiers.new('Worn physical edges','BEVEL');mod.width=bevel;mod.segments=3
 return o

def height(x,y):
 bank=max(0,min(1,(abs(x-math.sin(y*.1)*.6)-3.3)/3.5));bank=bank*bank*(3-2*bank)
 return -.7+bank*(1.1+.18*math.sin(x*.5+y*.2))+.035*math.sin(x*2+y)*bank
N=160;verts=[];faces=[]
for j in range(N+1):
 y=-25+j*80/N
 for i in range(N+1):
  x=-40+i*80/N;verts.append((x,y,height(x,y)))
for j in range(N):
 for i in range(N):
  a=j*(N+1)+i;faces.append((a,a+1,a+N+2,a+N+1))
mesh=bpy.data.meshes.new('Sculpted bank');mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new('Soil and submerged pond bed',mesh);scene.collection.objects.link(o);o.data.materials.append(earth)
uv=mesh.uv_layers.new()
for poly in mesh.polygons:
 poly.use_smooth=True
 for idx in poly.loop_indices:
  v=mesh.vertices[mesh.loops[idx].vertex_index].co;uv.data[idx].uv=((v.x+40)/80,(v.y+25)/80)
water=material('Water IOR 1.333',(.70,.82,.78),.045);p=water.node_tree.nodes.get('Principled BSDF');p.inputs['Transmission Weight'].default_value=1;p.inputs['IOR'].default_value=1.333
n=water.node_tree.nodes;l=water.node_tree.links;noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=3;noise.inputs['Detail'].default_value=3;bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.16;bump.inputs['Distance'].default_value=.035;l.new(noise.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],p.inputs['Normal'])
cube('Pond volume',(0,12,-.3),(65,70,.6),water,0)
arch=lambda x:1.0+.9*(1-(x/6.6)**2)
for i in range(55):
 x=-6.6+i*13.2/54;o=cube('Bridge deck plank',(x,8,arch(x)),(.225,2.3,.12),wood,.014);o.rotation_euler.y=math.atan(1.8*x/6.6**2)
 if i%6==0:
  for side in [-1,1]:
   cube('Bridge post',(x,8+side*1.05,arch(x)+.52),(.12,.12,1.15),wood,.018)
   for yy in [-.8,.8]:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=8,ring_count=4,radius=.022,location=(x,8+yy,arch(x)+.075));bpy.context.object.data.materials.append(metal)
for side in [-1,1]:
 for offset in [-.23,.5,1.03]:
  c=bpy.data.curves.new('Arched timber rail','CURVE');c.dimensions='3D';c.bevel_depth=.055 if offset>0 else .11;c.bevel_resolution=3
  sp=c.splines.new('POLY');sp.points.add(80)
  for i,pt in enumerate(sp.points):
   x=-6.7+i*13.4/80;pt.co=(x,8+side*1.04,arch(x)+offset,1)
  rail=bpy.data.objects.new('Continuous bridge rail',c);scene.collection.objects.link(rail);rail.data.materials.append(wood)
for x in [-5,5]:
 for y in [7.1,8.9]:
  bottom=height(x,y);top=arch(x);cube('Bridge structural pier',(x,y,(top+bottom)/2),(.22,.22,top-bottom),wood)

def import_collection(path,name,limit=None):
 before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=str(path));objects=set(bpy.data.objects)-before
 meshes=sorted((o for o in objects if o.type=='MESH'),key=lambda o:o.name)
 chosen=meshes[:limit] if limit else meshes
 # Scan sets contain multiple specimens. Isolate one, preserve its transforms,
 # then center the instance footprint so a tree cannot drift into the pond.
 copies=[]
 for obj in chosen:
  clone=obj.copy();clone.data=obj.data;matrix=obj.matrix_world.copy();clone.parent=None;clone.matrix_world=matrix;copies.append(clone)
 for obj in objects:
  for old in list(obj.users_collection):old.objects.unlink(obj)
 coll=bpy.data.collections.new(name)
 for obj in copies:coll.objects.link(obj)
 coords=[o.matrix_world@Vector(v) for o in copies for v in o.bound_box]
 low=min(v.z for v in coords);high=max(v.z for v in coords)
 center=Vector(((min(v.x for v in coords)+max(v.x for v in coords))/2,(min(v.y for v in coords)+max(v.y for v in coords))/2,low))
 for obj in copies:obj.location-=center
 return coll,0,max(.01,high-low)

def instance(model,name,x,y,size,lean=0):
 coll,low,h=model;o=bpy.data.objects.new(name,None);o.instance_type='COLLECTION';o.instance_collection=coll;scene.collection.objects.link(o)
 s=size/h;o.scale=(s,s,s);o.location=(x,y,height(x,y)-low*s);o.rotation_euler=(lean,lean*.6,random.uniform(0,6.28));return o
models=ROOT/'public/experience/assets/models'
pine=import_collection(models/'pine-small.glb','CC0 pine sapling',2)
fern=import_collection(models/'fern_02/fern_02.gltf','CC0 fern')
rock=import_collection(models/'rock_moss_set_01/rock_moss_set_01.gltf','CC0 moss rocks',1)
for i in range(70):
 side=-1 if i%2 else 1;y=random.uniform(-9,47);x=side*random.uniform(7,27);instance(pine,'Forest pine',x,y,random.uniform(6,13),random.uniform(-.07,.07))
for i in range(85):
 side=-1 if i%2 else 1;y=random.uniform(-10,35);x=side*random.uniform(4.8,12);instance(fern,'Understory fern',x,y,random.uniform(.35,.85))
for i in range(25):
 side=-1 if i%2 else 1;y=random.uniform(-8,30);x=side*random.uniform(4.0,6.4);o=instance(rock,'Mossy shore rocks',x,y,random.uniform(.35,1.2));o.location.z-=.12
# Lights emit into the scene; no glow cards or composited shafts.
paper=material('Warm lantern diffuser',(.68,.48,.24),.8);p=paper.node_tree.nodes.get('Principled BSDF');p.inputs['Emission Color'].default_value=(1,.38,.10,1);p.inputs['Emission Strength'].default_value=2
for x,y in [(-5,-2),(5,3),(-6,10),(6,11)]:
 z=height(x,y)
 for radius,depth,zz in [(.36,.18,.09),(.11,.8,.58),(.34,.12,1.02)]:
  bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=radius,depth=depth,location=(x,y,z+zz));bpy.context.object.data.materials.append(stone)
 cube('Lantern diffuser',(x,y,z+1.28),(.3,.3,.40),paper,.01)
 for dx in [-.21,.21]:
  for dy in [-.21,.21]:cube('Lantern frame',(x+dx,y+dy,z+1.27),(.055,.055,.50),metal,.008)
 bpy.ops.mesh.primitive_cone_add(vertices=32,radius1=.49,radius2=.12,depth=.23,location=(x,y,z+1.64));bpy.context.object.data.materials.append(stone)
 light=bpy.data.lights.new('Warm lantern practical','POINT');light.energy=24;light.color=(1,.43,.16);light.shadow_soft_size=.12;o=bpy.data.objects.new('Lantern illumination',light);scene.collection.objects.link(o);o.location=(x,y,z+1.3)
world=bpy.data.worlds.new('Authored moonlit sky');scene.world=world;world.use_nodes=True
world.node_tree.nodes['Background'].inputs['Color'].default_value=(.13,.21,.34,1);world.node_tree.nodes['Background'].inputs['Strength'].default_value=.16
sun=bpy.data.lights.new('Single moon key','SUN');sun.energy=.8;sun.color=(.67,.79,1);sun.angle=math.radians(.52)
o=bpy.data.objects.new('Moon illumination',sun);scene.collection.objects.link(o);o.rotation_euler=Vector((.2,-.45,-1)).to_track_quat('-Z','Y').to_euler()
moon=material('Moon disk',(.75,.8,.9),1);p=moon.node_tree.nodes.get('Principled BSDF');p.inputs['Emission Color'].default_value=(.7,.79,1,1);p.inputs['Emission Strength'].default_value=2
bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=1.1,location=(-9,45,19));bpy.context.object.name='Visible moon';bpy.context.object.data.materials.append(moon)
# Genuine Cycles volumetric transport, deliberately low density.
fog=bpy.data.materials.new('Ground mist volume');fog.use_nodes=True;n=fog.node_tree.nodes;n.clear();out=n.new('ShaderNodeOutputMaterial');v=n.new('ShaderNodeVolumeScatter');v.inputs['Color'].default_value=(.65,.74,.84,1);v.inputs['Density'].default_value=.018;v.inputs['Anisotropy'].default_value=.35;fog.node_tree.links.new(v.outputs[0],out.inputs['Volume']);cube('Pond ground mist',(0,14,.45),(30,50,1.0),fog,0)
camdata=bpy.data.cameras.new('hero');camera=bpy.data.objects.new('hero',camdata);scene.collection.objects.link(camera);camera.location=(.8,-15,2.6);target=Vector((0,8,2.6));camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler();camdata.lens=32;camdata.dof.use_dof=True;camdata.dof.focus_distance=(target-camera.location).length;camdata.dof.aperture_fstop=8;scene.camera=camera
scene.render.fps=24;scene.frame_start=1;scene.frame_end=144
# Preview is intentionally ungraded: no bloom, grain, blur or chromatic effects.
bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'scripts/render/forest-garden-v2.blend'))
scene.render.filepath=str(OUT/'hero-preview-v2.png');bpy.ops.render.render(write_still=True)
print('ASLNS_RENDER_COMPLETE',scene.render.filepath)
