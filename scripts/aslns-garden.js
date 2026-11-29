/* ASLNS original garden geometry. Uses existing Three.js runtime and material library. */
async function buildAslnsGarden() {
 const garden=new THREE.Group();garden.name='ASLNS moon garden';
 const wood=surface(wallWood(),[2,1],{color:0x796d55,normal:.7,roughness:.72});
 const loader=new THREE.TextureLoader();
 for(const [slot,file,srgb] of [['map','Diffuse',true],['normalMap','nor_gl',false],['roughnessMap','Rough',false]]){
  loader.load('assets/pbr/wood-'+file+'.jpg',texture=>{texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(1,2);texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(srgb)texture.encoding=THREE.sRGBEncoding;wood[slot]?.dispose();wood[slot]=texture;wood.color.setHex(0xa6a08c);wood.needsUpdate=true;});
 }
 const stone=surface(texStone(82,{base:[95,102,91]}),[1.5,1.5],{color:0x9aab99,normal:1.1,roughness:.62});
 const brass=new THREE.MeshStandardMaterial({color:0xbdaa70,metalness:.65,roughness:.36});
 const paper=new THREE.MeshStandardMaterial({color:0xf0d8a1,emissive:0xffb85d,emissiveIntensity:1.1,roughness:.8});
 function mesh(geo,mat,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;garden.add(m);return m;}
 // A low arched timber bridge spans the pond horizontally, a new silhouette.
 const bz=-25;
 for(let i=0;i<49;i++){
  const x=-13+i*26/48,y=1.4+3.3*(1-(x/13)**2);
  const plank=mesh(new THREE.BoxGeometry(.52,.22,5.2),wood,x,y,bz);
  plank.rotation.z=Math.atan(-6.6*x/169);
  if(i%4===0)for(const side of [-1,1]){
   mesh(new THREE.CylinderGeometry(.09,.12,1.9,8),wood,x,y+1,bz+side*2.45);
   mesh(new THREE.SphereGeometry(.15,8,6),brass,x,y+1.98,bz+side*2.45);
  }
 }
 for(const side of [-1,1])for(const h of [.65,1.65]){
  const points=Array.from({length:33},(_,i)=>{const x=-13+i*26/32;return new THREE.Vector3(x,1.4+3.3*(1-(x/13)**2)+h,bz+side*2.45)});
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),48,.09,6,false),wood,0,0,0);
 }
 // Quiet water with physical roughness and thin moving concentric ripples.
 const waterMaterial=new THREE.MeshPhysicalMaterial({color:0x0a1918,metalness:.45,roughness:.12,clearcoat:1,clearcoatRoughness:.07,normalMap:tx(texFloor().normal,{srgb:false,wrap:THREE.RepeatWrapping,repeat:[18,18]}),normalScale:new THREE.Vector2(.12,.12)});
 const water=mesh(new THREE.CylinderGeometry(90,90,.14,96),waterMaterial,0,.04,-29);water.castShadow=false;WORLD.gardenWater=water;
 WORLD.gardenRipples=[];
 for(let i=0;i<(LOW?5:10);i++){
  const material=new THREE.MeshBasicMaterial({color:0xa4c9b5,transparent:true,opacity:.13,side:THREE.DoubleSide,depthWrite:false});
  const ring=mesh(new THREE.RingGeometry(.97,1,48),material,Math.sin(i*4.1)*18,.13,-15-i*3.4);ring.rotation.x=-Math.PI/2;ring.userData.phase=i*.73;WORLD.gardenRipples.push(ring);
 }
 // Slender bamboo grove; grouped rods keep draw calls modest on phones.
 const bamboo=[];
 for(let i=0;i<(LOW?28:48);i++){
  const side=i%2?1:-1,x=side*(12+(i%9)*1.5),z=-35-Math.floor(i/9)*4,y=9+(i%7);
  bamboo.push(new THREE.CylinderGeometry(.12,.20,y,6).translate(x,y/2,z));
  for(let k=1;k<5;k++)bamboo.push(new THREE.CylinderGeometry(.22,.22,.10,6).translate(x,y*k/5,z));
 }
 mesh(mergeGeos(bamboo),new THREE.MeshStandardMaterial({color:0x52765b,roughness:.86}),0,0,0);
 // Asymmetric floating paper lanterns and their reflected warm glints.
 WORLD.gardenLanterns=[];
 for(let i=0;i<(LOW?10:18);i++){
  const x=Math.sin(i*2.4)*(9+i*.45),y=5+(i%6)*2.0,z=-18-(i%7)*4.5;
  const lamp=new THREE.Group();lamp.position.set(x,y,z);lamp.userData.baseY=y;lamp.userData.phase=i*1.7;
  const shade=new THREE.Mesh(new THREE.SphereGeometry(.44,24,16),paper);shade.scale.set(1,1.35,1);lamp.add(shade);
  for(const h of [-.56,.56]){const cap=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.1,12),wood);cap.position.y=h;lamp.add(cap)}
  for(let r=0;r<8;r++){
   const rib=new THREE.Mesh(new THREE.TorusGeometry(.445,.009,4,32),brass);rib.rotation.y=r*Math.PI/8;rib.scale.y=1.35;lamp.add(rib);
  }
  if(i<4){const light=new THREE.PointLight(0xffcb88,1.8,12,2);lamp.add(light)}
  garden.add(lamp);WORLD.gardenLanterns.push(lamp);
  const gleam=mesh(new THREE.PlaneGeometry(.20,2.2),new THREE.MeshBasicMaterial({color:0xe9b76e,transparent:true,opacity:.12,depthWrite:false}),x,.14,z);gleam.rotation.x=-Math.PI/2;
 }
 // Stepping stones lead around the near edge instead of the old temple stairs.
 for(let i=0;i<13;i++){const a=i*.18;mesh(new THREE.CylinderGeometry(1.1,1.3,.32,7),stone,Math.sin(a)*10-8,.22,-5-i*1.3)}
 const foliage=[];
 for(let i=0;i<(LOW?65:120);i++){
  const x=(i%2?1:-1)*(12+(i%9)*1.5),y=7+(i%7),z=-35-Math.floor((i%48)/9)*4;
  const leaf=new THREE.SphereGeometry(.45,5,3);leaf.scale(2.4,.12,.45);leaf.rotateZ(Math.sin(i)*.6);leaf.translate(x+Math.sin(i)*1.2,y,z);foliage.push(leaf);
 }
 mesh(mergeGeos(foliage),new THREE.MeshStandardMaterial({color:0x65896b,roughness:.9}),0,0,0);
 scene.add(garden);WORLD.temple=garden;WORLD.templeTop=18;
 const rim=new THREE.DirectionalLight(0xb4d4ed,.85);rim.position.set(-18,16,-35);rim.target.position.set(0,3,-25);scene.add(rim,rim.target);
 const warm=new THREE.PointLight(0xffbb71,4,32,2);warm.position.set(2,5,-22);scene.add(warm);
 // Detailed CC0 geometry shares buffers/materials through instancing.
 try {
  const {GLTFLoader}=await import('./vendor/GLTFLoader.js');
  const assetLoader=new GLTFLoader();
  const results=await Promise.allSettled(['fern_02','rock_moss_set_01'].map(id=>assetLoader.loadAsync('assets/models/'+id+'/'+id+'.gltf')));
  results.forEach((result,assetIndex)=>{
   if(result.status!=='fulfilled'){console.warn('Garden detail unavailable',result.reason);return;}
   const meshes=[];result.value.scene.traverse(o=>{if(o.isMesh)meshes.push(o)});
   meshes.forEach((template,variant)=>{
    const count=assetIndex===0?(LOW?5:11):(LOW?2:4);
    const instances=new THREE.InstancedMesh(template.geometry,template.material,count);
    const dummy=new THREE.Object3D();
    for(let i=0;i<count;i++){
     const n=i*meshes.length+variant,side=n%2?1:-1;
     const z=assetIndex===0?-4-(n%23)*1.7:-8-(n%13)*2.5;
     const x=side*(assetIndex===0?9+(n%5)*1.5:7+(n%4)*2.8);
     const scale=assetIndex===0?2.8+(n%4)*.3:.65+(n%3)*.18;
     dummy.position.set(x,assetIndex===0?.2:.15,z);dummy.rotation.set(0,n*2.399,0);dummy.scale.setScalar(scale);dummy.updateMatrix();instances.setMatrixAt(i,dummy.matrix);
    }
    instances.castShadow=!LOW;instances.receiveShadow=true;instances.frustumCulled=false;
    instances.material.envMapIntensity=.3;
    garden.add(instances);
   });
  });
 }catch(error){console.warn('Optional garden models failed',error)}
 // One static environment capture provides real surrounding geometry in specular highlights.
 const env=new THREE.WebGLCubeRenderTarget(LOW?128:256,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
 const probe=new THREE.CubeCamera(.1,160,env);probe.position.set(0,1,-25);scene.add(probe);
 water.visible=false;probe.update(renderer,scene);water.visible=true;
 waterMaterial.envMap=env.texture;waterMaterial.envMapIntensity=1.2;waterMaterial.needsUpdate=true;
 wood.envMap=env.texture;wood.envMapIntensity=.2;wood.needsUpdate=true;

}
