/* ASLNS original garden geometry. Uses existing Three.js runtime and material library. */
function buildAslnsGarden() {
 const garden=new THREE.Group();garden.name='ASLNS moon garden';
 const wood=surface(wallWood(),[2,1],{color:0x796d55,normal:.7,roughness:.72});
 const stone=new THREE.MeshStandardMaterial({color:0x46594e,roughness:.95});
 const brass=new THREE.MeshStandardMaterial({color:0xbdaa70,metalness:.65,roughness:.36});
 const paper=new THREE.MeshStandardMaterial({color:0xf0d8a1,emissive:0xffb85d,emissiveIntensity:1.1,roughness:.8});
 function mesh(geo,mat,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);garden.add(m);return m;}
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
 mesh(new THREE.CylinderGeometry(90,90,.14,64),new THREE.MeshStandardMaterial({color:0x102d29,metalness:.68,roughness:.24}),0,.04,-29);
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
  const shade=new THREE.Mesh(new THREE.SphereGeometry(.44,12,8),paper);shade.scale.set(1,1.35,1);lamp.add(shade);
  for(const h of [-.56,.56]){const cap=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.1,12),wood);cap.position.y=h;lamp.add(cap)}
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
}
