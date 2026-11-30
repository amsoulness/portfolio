/* ASLNS forest garden. Photographic lighting, scanned vegetation and real planar reflections. */
async function buildAslnsGarden() {
 const garden=new THREE.Group();garden.name='ASLNS forest garden';scene.add(garden);
 WORLD.temple=garden;WORLD.templeTop=18;WORLD.fg=[];WORLD.ripples=[];WORLD.gardenLanterns=[];WORLD.gardenRipples=[];WORLD.forestWind=[];
 const loader=new THREE.TextureLoader();
 const textureJobs=[];
 function pbr(prefix,repeat,color){
  const mat=new THREE.MeshStandardMaterial({color,roughness:.88});
  for(const [slot,file,srgb] of [['map','Diffuse',true],['normalMap','nor_gl',false],['roughnessMap','Rough',false],...(prefix==='ground'?[['aoMap','AO',false]]:[])]) textureJobs.push(loader.loadAsync('assets/pbr/'+prefix+'-'+file+'.jpg').then(t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...repeat);t.anisotropy=Math.min(LOW?4:8,renderer.capabilities.getMaxAnisotropy());if(srgb)t.encoding=THREE.sRGBEncoding;mat[slot]=t;mat.needsUpdate=true;}).catch(error=>console.warn('Material map unavailable',prefix,slot,error)));
  mat.normalScale.set(.65,.65);return mat;
 }
 const wood=pbr('wood',[1,2],0x8c8574),earth=pbr('ground',[32,32],0x414b32);
 // Retire the old temple's fill lights; the forest uses one sun, HDR and local lamps.
 scene.children.filter(o=>o.isPointLight).forEach(o=>scene.remove(o));
 function mesh(geo,mat,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=!LOW;m.receiveShadow=true;garden.add(m);return m;}
 // Continuous banks descend below the waterline: no floating vegetation or scenery.
 function height(x,z){const bend=Math.sin(z*.065)*1.7;const edge=Math.abs(x-bend);const shore=THREE.MathUtils.smoothstep(edge,7,14);return -1.65+shore*(3.2+Math.sin(x*.17+z*.08)*.5+Math.sin(z*.23)*.24)+shore*(Math.sin(x*1.7+z*.7)*.055+Math.cos(x*.8-z*1.3)*.035);}
 const terrain=new THREE.PlaneGeometry(180,180,LOW?90:180,LOW?90:180);terrain.rotateX(-Math.PI/2);terrain.translate(0,0,-35);
 const positions=terrain.attributes.position;
 for(let i=0;i<positions.count;i++)positions.setY(i,height(positions.getX(i),positions.getZ(i)));
 const colors=[];
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),z=positions.getZ(i),h=positions.getY(i);
  const c=new THREE.Color().setRGB(.65,.72,.55);const wet=THREE.MathUtils.smoothstep(h,-.2,1.5);
  c.multiplyScalar(.42+wet*.58+(Math.sin(x*.6)*Math.sin(z*.3))*.12);colors.push(c.r,c.g,c.b);
 }
 terrain.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));earth.vertexColors=true;
 terrain.setAttribute('uv2',terrain.attributes.uv.clone());earth.aoMapIntensity=.85;
 terrain.computeVertexNormals();const land=mesh(terrain,earth,0,0,0);land.castShadow=false;
 // Weathered timber, restrained proportions, proper supporting ribs.
 const bz=-25,arch=x=>1.6+1.65*(1-(x/13)**2);
 // Bevels catch narrow highlights rather than leaving razor-sharp box silhouettes.
 function timberGeometry(w,h,d){
  const shape=new THREE.Shape();shape.moveTo(-w/2,-d/2);shape.lineTo(w/2,-d/2);shape.lineTo(w/2,d/2);shape.lineTo(-w/2,d/2);shape.closePath();
  const g=new THREE.ExtrudeGeometry(shape,{depth:h-.035,bevelEnabled:true,bevelThickness:.0175,bevelSize:.0175,bevelSegments:2,steps:1});g.rotateX(-Math.PI/2);g.center();
  const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/w,uv.getY(i)/d);return g;
 }
 const planks=new THREE.InstancedMesh(timberGeometry(.365,.18,3.8),wood,65);
 const posts=new THREE.InstancedMesh(timberGeometry(.15,1.35,.15),wood,18);
 const metal=new THREE.MeshStandardMaterial({color:0x494738,metalness:.78,roughness:.48});
 const bolts=new THREE.InstancedMesh(new THREE.CylinderGeometry(.026,.026,.015,8),metal,130);
 const placement=new THREE.Object3D();let postIndex=0;
 for(let i=0;i<65;i++){
  const x=-13+i*26/64,y=arch(x)+Math.sin(i*2.7)*.008;
  placement.position.set(x,y,bz);placement.rotation.set(0,0,Math.atan(-3.3*x/169));placement.updateMatrix();planks.setMatrixAt(i,placement.matrix);
  planks.setColorAt(i,new THREE.Color().setScalar(.8+.18*(.5+.5*Math.sin(i*7.13))));
  for(const side of [-1,1]){
   placement.position.set(x,y+.105,bz+side*1.4);placement.rotation.set(0,0,Math.atan(-3.3*x/169));placement.updateMatrix();bolts.setMatrixAt(i*2+(side===1?1:0),placement.matrix);
   if(i%8===0){placement.position.set(x,y+.68,bz+side*1.78);placement.rotation.set(0,0,0);placement.updateMatrix();posts.setMatrixAt(postIndex++,placement.matrix);}
  }
 }
 for(const part of [planks,posts,bolts]){part.castShadow=!LOW;part.receiveShadow=true;garden.add(part);}
 for(const side of [-1,1])for(const h of [-.35,.60,1.3]){
  const points=Array.from({length:49},(_,i)=>{const x=-13+i*26/48;return new THREE.Vector3(x,arch(x)+h,bz+side*1.78)});
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),64,h<0?.16:.065,8,false),wood,0,0,0);
 }
 // HDR provides coherent foliage highlights and natural sky reflections.
 try{
  const {RGBELoader}=await import('./vendor/RGBELoader.js');
  const hdr=await new RGBELoader().loadAsync('assets/environment/'+(LOW?'forest-grove-mobile.hdr':'forest-grove.hdr'));
  hdr.mapping=THREE.EquirectangularReflectionMapping;
  const pmrem=new THREE.PMREMGenerator(renderer);const env=pmrem.fromEquirectangular(hdr);
  scene.environment=env.texture;
  // Keep the illumination HDR, while exposing the distant photographic plate separately.
  const background=hdr.clone();background.image={...hdr.image,data:hdr.image.data.slice()};
  for(let i=0;i<background.image.data.length;i+=4)for(let c=0;c<3;c++)background.image.data[i+c]=THREE.DataUtils.toHalfFloat(THREE.DataUtils.fromHalfFloat(background.image.data[i+c])*.42);
  background.needsUpdate=true;scene.background=background;scene.backgroundBlurriness=.025;pmrem.dispose();
 }catch(error){console.warn('Forest lighting unavailable',error);scene.background=new THREE.Color(0x26382e);}
 scene.fog=new THREE.FogExp2(0x17291f,.012);
 if(WORLD.key){WORLD.key.intensity=1.15;WORLD.key.color.setHex(0xffead0);WORLD.key.position.set(-18,28,-18);WORLD.key.target.position.set(0,0,-25);}
 const bounce=new THREE.HemisphereLight(0xc4d1b7,0x433523,.14);garden.add(bounce);
 if(WORLD.key?.shadow){const c=WORLD.key.shadow.camera;c.left=-34;c.right=34;c.top=38;c.bottom=-24;c.far=100;c.updateProjectionMatrix();WORLD.key.shadow.normalBias=.055;}
 // Official Three.js water shader, not a painted reflection or a flat mirror decal.
 const {Water}=await import('./vendor/Water.js');
 const normals=await loader.loadAsync('assets/pbr/water-normal.jpg');normals.wrapS=normals.wrapT=THREE.RepeatWrapping;
 const water=new Water(new THREE.PlaneGeometry(180,180),{textureWidth:LOW?256:512,textureHeight:LOW?256:512,waterNormals:normals,sunDirection:new THREE.Vector3(-.4,1,-.3).normalize(),sunColor:0xffecd2,waterColor:0x102c29,distortionScale:.20,fog:true});
 water.rotation.x=-Math.PI/2;water.position.set(0,.04,-35);garden.add(water);WORLD.gardenWater=water;water.material.uniforms.size.value=2.5;
 // Calibrate the official water material for a calm pond: correct dielectric Fresnel,
 // weaker normal slopes and no artificial constant added to its reflections.
 water.material.fragmentShader=water.material.fragmentShader.replace('float rf0 = 0.3;', 'float rf0 = 0.02;').replace('vec3( 1.5, 1.0, 1.5 )','vec3( 0.35, 1.0, 0.35 )').replace('vec3( 0.1 ) + reflectionSample * 0.9','reflectionSample * 0.9');
 water.material.needsUpdate=true;
 const reflect=water.onBeforeRender;let reflectionFrame=0;
 water.onBeforeRender=function(...args){if(!LOW||reflectionFrame++%3===0)reflect.apply(this,args);};
 // Scan-based assets use shared buffers and materials; deterministic placements.
 const {GLTFLoader}=await import('./vendor/GLTFLoader.js');const gltf=new GLTFLoader();
 const files=['fern_02/fern_02.gltf','rock_moss_set_01/rock_moss_set_01.gltf',LOW?'pine-small-mobile.glb':'pine-small.glb'];
 const loaded=await Promise.allSettled(files.map(file=>gltf.loadAsync('assets/models/'+file)));
 loaded.forEach((result,kind)=>{
  if(result.status!=='fulfilled'){console.warn('Garden asset unavailable',files[kind],result.reason);return;}
  const templates=[];result.value.scene.traverse(o=>{if(o.isMesh)templates.push(o)});
  templates.forEach((template,variant)=>{
   const count=kind===2?(LOW?10:22):kind===0?(LOW?18:32):(LOW?5:9);
   const material=template.material.clone();material.envMapIntensity=kind===2?.65:.8;
   if(kind===1){material.roughness=.72;material.normalScale?.set(.85,.85);}
   if(material.map)material.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
   const instances=new THREE.InstancedMesh(template.geometry,material,count);const dummy=new THREE.Object3D();const roots=[];
   for(let i=0;i<count;i++){
    // Each tree has a bark/needle pair: both share identical placement.
    const v=kind===2?Math.floor(variant/2):variant,n=i*(kind===2?3:templates.length)+v,side=n%2?1:-1;
    const z=(kind===2?-10-(n%15)*4.2:-2-(n%29)*1.9)+Math.sin(n*7.31)*.65;
    const x=side*(kind===2?14+(n%6)*3:kind===0?10+(n%6)*1.3:8+(n%5)*1.2)+Math.sin(z*.065)*1.7+Math.sin(n*4.17)*.45;
    const scale=kind===2?8+(n%5)*1.2:kind===0?2.7+(n%4)*.28:1.05+(n%4)*.2;
    dummy.position.set(x,height(x,z)-(kind===1?.15:0),z);dummy.rotation.set(0,n*2.399,0);dummy.scale.setScalar(scale);dummy.updateMatrix();instances.setMatrixAt(i,dummy.matrix);
    // Shared bark/needle placement and subtle seasonal tint avoid repeated clones.
    const tint=new THREE.Color().setRGB(.82+.14*(.5+.5*Math.sin(n*1.73)),.86+.12*(.5+.5*Math.cos(n*2.17)),.76+.16*(.5+.5*Math.sin(n*.91)));
    instances.setColorAt(i,tint);
    if(kind!==1)roots.push({x:dummy.position.x,y:dummy.position.y,z,scale,angle:n*2.399,phase:n*.73});
   }
   instances.castShadow=!LOW;instances.receiveShadow=true;instances.frustumCulled=false;garden.add(instances);
   if(kind!==1){instances.instanceMatrix.setUsage(THREE.DynamicDrawUsage);WORLD.forestWind.push({instances,roots,strength:kind===2?.006:.018});}
   if(kind===1){
    // Smaller pieces from the same scans break up the edge and seat the large rocks.
    const gravelMaterial=material.clone();gravelMaterial.roughness=.48;gravelMaterial.envMapIntensity=.8;
    const stones=new THREE.InstancedMesh(template.geometry,gravelMaterial,LOW?14:28);
    for(let j=0;j<stones.count;j++){
     const n=j*templates.length+variant,side=n%2?1:-1,z=-1-(n%61)*.95;
     const x=side*(9.1+(n%4)*.33)+Math.sin(z*.065)*1.7;
     dummy.position.set(x,height(x,z)-.035,z);dummy.scale.set(.13+(n%5)*.045,.12+(n%3)*.03,.17+(n%4)*.05);dummy.rotation.set(.08*Math.sin(n),n*2.399,.05*Math.cos(n));dummy.updateMatrix();stones.setMatrixAt(j,dummy.matrix);
     stones.setColorAt(j,new THREE.Color().setScalar(.38+(n%5)*.07));
    }
    stones.castShadow=!LOW;stones.receiveShadow=true;stones.frustumCulled=false;garden.add(stones);
   }
  });
 });
 await Promise.allSettled(textureJobs);
 // A handful of grounded stone lanterns, rather than bright floating props.
 for(const [x,z] of [[11,-10],[-11,-17],[13,-28],[-13,-30]]){
  const lantern=buildLantern(x,z,.8,height(x,z));
  const originalStone=lantern.children[0].material;const stone=originalStone.clone();stone.roughness=.91;stone.color.setHex(0x747c69);
  const remove=[];
  lantern.traverse(part=>{
   if(part.isPointLight){part.color.setHex(0xffc38b);part.intensity=.85;part.distance=5;}
   if(!part.isMesh)return;
   part.receiveShadow=true;part.castShadow=!LOW;
   if(part.userData.billboard){remove.push(part);return;}
   if(part.geometry.parameters.radialSegments===4){remove.push(part);return;}
   if(part.material.isMeshBasicMaterial){part.material=new THREE.MeshStandardMaterial({color:0xd9b77f,emissive:0xffb86b,emissiveIntensity:.65,roughness:.82});}
   else if(part.material===originalStone)part.material=stone;
  });
  remove.forEach(part=>lantern.remove(part));
  // Curved stone eaves and an edge lip give the cap real thickness and silhouette.
  const profile=[[.03,.36],[.13,.29],[.26,.19],[.42,.10],[.59,.045],[.70,.025],[.70,-.025],[.60,-.045],[.32,-.06],[.03,-.06]].map(([r,y])=>new THREE.Vector2(r,y));
  const cap=new THREE.Mesh(new THREE.LatheGeometry(profile,LOW?16:32),stone);cap.position.y=1.94;cap.castShadow=!LOW;cap.receiveShadow=true;lantern.add(cap);
 }
 // These lamps have steady, physical illumination instead of animated glow cards.
 WORLD.lanternLights=[];WORLD.lanternGlows=[];
 for(const x of [-9,9])for(const side of [-1,1]){
  const ground=height(x,bz+side*1.6),top=arch(x)-.2;
  const pier=mesh(timberGeometry(.27,Math.max(.2,top-ground),.27),wood,x,(top+ground)/2,bz+side*1.6);
  pier.rotation.z=side*.025;
 }

}

// Root-anchored motion keeps trunks and needle primitives moving together.
let forestDummy=null;let forestFrame=0;
function updateForestWind(time){
 if(REDUCE||!WORLD.forestWind||forestFrame++%(LOW?4:2)!==0)return;
 if(!forestDummy)forestDummy=new THREE.Object3D();
 // Refresh moving canopy shadows sparingly; mobile keeps its shadow-free path.
 if(!LOW&&WANT_SHADOW&&WORLD.key&&forestFrame%12===1)WORLD.key.shadow.needsUpdate=true;
 for(const batch of WORLD.forestWind){
  batch.roots.forEach((r,i)=>{
   forestDummy.position.set(r.x,r.y,r.z);forestDummy.scale.setScalar(r.scale);
   forestDummy.rotation.set(Math.sin(time*.38+r.phase)*batch.strength,r.angle,Math.sin(time*.31+r.phase*.4)*batch.strength*.65);
   forestDummy.updateMatrix();batch.instances.setMatrixAt(i,forestDummy.matrix);
  });batch.instances.instanceMatrix.needsUpdate=true;
 }
}
