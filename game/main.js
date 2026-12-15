import * as THREE from 'three';

const canvas=document.querySelector('#view');
const renderer=new THREE.WebGLRenderer({canvas,antialias:(window.devicePixelRatio||1)<2,alpha:false,powerPreference:'high-performance'});
let qualityDpr=1.6;
const isMobile=/Android|iPhone|iPad|Mobile/i.test((typeof navigator!=='undefined'&&navigator.userAgent)||'');
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,qualityDpr));
function getViewport(){const vv=window.visualViewport;return {w:Math.max(1,Math.round(vv?.width||window.innerWidth)),h:Math.max(1,Math.round(vv?.height||window.innerHeight))};}
function resizeRenderer(){const {w,h}=getViewport();renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,qualityDpr));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.18;

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x667984);
scene.fog=new THREE.FogExp2(0x71818a,.012);
const camera=new THREE.PerspectiveCamera(76,getViewport().w/getViewport().h,.08,140);
camera.position.set(0,1.72,7);
camera.rotation.order='YXZ';
scene.add(camera);
resizeRenderer();

const hemi=new THREE.HemisphereLight(0xb8d0dc,0x202a2b,1.05);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffd1a0,2.35);sun.position.set(-13,24,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-28;sun.shadow.camera.right=28;sun.shadow.camera.top=28;sun.shadow.camera.bottom=-28;sun.shadow.bias=-.00035;scene.add(sun);
function applyQuality(q='high'){const p=({ultra:{dpr:2,shadow:3072,enabled:true,exposure:1.22},high:{dpr:1.6,shadow:2048,enabled:true,exposure:1.18},balanced:{dpr:1.25,shadow:1536,enabled:true,exposure:1.12},low:{dpr:1,shadow:1024,enabled:false,exposure:1.05}})[q]||{dpr:1.6,shadow:2048,enabled:true,exposure:1.18};qualityDpr=p.dpr;const shadowWasOn=renderer.shadowMap.enabled;renderer.shadowMap.enabled=p.enabled;sun.shadow.mapSize.set(p.shadow,p.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}sun.shadow.needsUpdate=true;if(shadowWasOn!==p.enabled)scene.traverse(o=>{if(o.material)for(const m of [].concat(o.material))m.needsUpdate=true});renderer.toneMappingExposure=p.exposure;resizeRenderer();}
const fill=new THREE.DirectionalLight(0x6f9db5,.72);fill.position.set(14,9,-18);scene.add(fill);

const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const concrete=mat(0x59615e),darkConcrete=mat(0x303b3c),floorMat=mat(0x454d4b),sandbag=mat(0x77715c),metal=mat(0x293438,.34,.82),rust=mat(0x814431,.62,.36),glass=new THREE.MeshStandardMaterial({color:0x78949b,metalness:.58,roughness:.22}),wood=mat(0x49382d);
function makeConcreteMap(){
 const c=document.createElement('canvas');c.width=512;c.height=512;const ctx=c.getContext('2d');
 ctx.fillStyle='#777d79';ctx.fillRect(0,0,512,512);
 for(let i=0;i<18000;i++){const v=75+Math.random()*125;ctx.fillStyle='rgba('+v+','+v+','+v+','+(Math.random()*.16)+')';ctx.fillRect(Math.random()*512,Math.random()*512,1+Math.random()*3,1+Math.random()*2)}
 // Faint vertical runoff, chipped edges and hairline cracks break the flat procedural surface.
 for(let i=0;i<42;i++){const x=Math.random()*512,y=Math.random()*512;ctx.strokeStyle='rgba(28,34,32,'+(.035+Math.random()*.06)+')';ctx.lineWidth=1+Math.random()*2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(Math.random()-.5)*10,y+18+Math.random()*95);ctx.stroke()}
 for(let i=0;i<22;i++){let x=Math.random()*512,y=Math.random()*512;ctx.strokeStyle='rgba(28,31,29,.22)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x,y);for(let k=0;k<4;k++){x+=(Math.random()-.5)*15;y+=8+Math.random()*15;ctx.lineTo(x,y)}ctx.stroke()}
 const tex=new THREE.CanvasTexture(c);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(3,3);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=renderer.capabilities.getMaxAnisotropy();return tex;
}
concrete.map=makeConcreteMap();concrete.needsUpdate=true;
darkConcrete.map=concrete.map;darkConcrete.needsUpdate=true;
floorMat.map=concrete.map;floorMat.needsUpdate=true;
const asphaltMap=(()=>{const c=document.createElement('canvas');c.width=512;c.height=512;const x=c.getContext('2d');x.fillStyle='#343b3b';x.fillRect(0,0,512,512);for(let i=0;i<15000;i++){const v=35+Math.random()*55;x.fillStyle='rgba('+v+','+v+','+v+','+(Math.random()*.18)+')';x.fillRect(Math.random()*512,Math.random()*512,1+Math.random()*3,1+Math.random()*2)}for(let i=0;i<16;i++){x.strokeStyle='rgba(12,16,16,.28)';x.lineWidth=1+Math.random()*2;x.beginPath();let px=Math.random()*512,py=Math.random()*512;x.moveTo(px,py);for(let k=0;k<5;k++){px+=(Math.random()-.5)*35;py+=(Math.random()-.5)*30;x.lineTo(px,py)}x.stroke()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,4);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t})();
const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100),floorMat);ground.rotation.x=-Math.PI/2;ground.position.y=0;ground.receiveShadow=true;scene.add(ground);
const grid=new THREE.GridHelper(100,80,0x77817a,0x68716b);grid.position.y=.012;grid.material.transparent=true;grid.material.opacity=.035;scene.add(grid);

function box(x,y,z,w,h,d,material,cast=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;scene.add(m);return m}
function cylinder(x,y,z,r1,r2,h,material,segments=12){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
function building(x,z,w,h,d,seed=0){
 box(x,h/2,z,w,h,d,concrete);
 // Recessed window bays with frames, sills and lintels create architectural depth.
 for(let y=1.35;y<h-.65;y+=1.9){for(let xx=-w/2+1;xx<w/2-.55;xx+=2.8){
   box(x+xx,y,z-d/2-.035,1.18,1.02,.10,darkConcrete,false);
   box(x+xx,y,z-d/2-.095,.92,.72,.045,glass,false);
   box(x+xx,y-.43,z-d/2-.13,1.08,.09,.12,metal,false);
   box(x+xx,y+.43,z-d/2-.13,1.08,.08,.12,darkConcrete,false);
 }}
 for(let xx=-w/2;xx<=w/2;xx+=2.8)box(x+xx,.14,z,w<5?.12:.16,.28,d+.12,darkConcrete,false);
 for(let k=0;k<4;k++){let xx=x-w*.42+(k/3)*w;box(xx,h*.5,z-d/2-.04,.12,h*.94,.12,darkConcrete,false)}
 box(x,h-.12,z,w+.28,.24,d+.28,metal,false);
 box(x,.28,z,w+.12,.34,d+.12,darkConcrete,false);
 box(x-w*.28,1.15,z-d/2-.075,1.25,2.3,.12,wood,false);
 box(x-w*.28,1.15,z-d/2-.15,.08,2.3,.06,metal,false);
 for(let vent=0;vent<4;vent++)box(x+w*.28+(vent%2)*.48,h*.72+Math.floor(vent/2)*.22,z-d/2-.09,.34,.07,.08,metal,false);
 // Exterior utility details: air-conditioning housings, drain pipes and cable junctions.
 for(let xx=-w*.32;xx<w*.34;xx+=Math.max(3.4,w*.28)){
  const ux=x+xx,uy=Math.min(h-1.15,2.35);
  box(ux,uy,z-d/2-.22,.82,.48,.32,darkConcrete,false);
  box(ux,uy-.02,z-d/2-.395,.62,.25,.035,metal,false);
  for(let fin=0;fin<5;fin++)box(ux-.23+fin*.115,uy-.02,z-d/2-.42,.018,.19,.018,glass,false);
  box(ux,uy-.29,z-d/2-.24,.92,.055,.38,metal,false);
  for(const side of [-1,1])box(ux+side*.49,uy,z-d/2-.23,.055,.55,.055,metal,false);
 }
 for(const side of [-1,1]){
  const px=x+side*(w*.47);
  cylinder(px,.5,z-d/2-.18,.045,.045,h-1,metal,8);
  for(let y=1;y<h-1;y+=2.1)box(px,y,z-d/2-.22,.17,.07,.12,rust,false);
 }
 // Facade-mounted warning placards and reinforced corner plates.
 for(const side of [-1,1]){
  box(x+side*(w*.44),2.35,z-d/2-.13,.34,.48,.035,warning,false);
  box(x+side*(w*.44),2.35,z-d/2-.155,.24,.34,.018,darkConcrete,false);
 }
}
// Shared materials must exist before the first building() call (declaring them later crashed the whole game on load).
const asphalt=mat(0x303a3b,.96),paint=mat(0xb6a47b,.72),warning=mat(0xb66a35,.62),debrisMat=[mat(0x59605b),mat(0x77766a),mat(0x3b4545)];asphalt.map=asphaltMap;asphalt.needsUpdate=true;
building(-13,-12,15,10,5);building(12,-14,13,13,6);building(-20,5,7,7,9);building(19,7,9,8,8);building(0,-25,24,15,4);
// Rooftop parapets, service ducts, wall-mounted HVAC housings and protective cages.
for(const [x,z,w,h] of [[-13,-12,15,10],[12,-14,13,13],[0,-25,24,15]]){
 box(x,h+.22,z,w+.22,.42,5.2, darkConcrete,false);
 for(const side of [-1,1]){box(x+side*(w*.48),h*.5,z-2.62,.16,h,.16,metal,false);box(x+side*(w*.48),h*.5,z-2.72,.28,.12,.12,warning,false)}
 for(let k=-1;k<=1;k++){const px=x+k*w*.27;box(px,h*.42,z-2.78,.95,.78,.48,darkConcrete,false);box(px,h*.42,z-3.035,.78,.54,.035,metal,false);for(let n=0;n<5;n++)box(px-.29+n*.145,h*.42,z-3.06,.025,.43,.025,glass,false);box(px,h*.42+.42,z-2.78,1.02,.08,.54,metal,false)}
 const pipeX=x+w*.39; cylinder(pipeX,h*.5,z-2.86,.065,.065,h,metal,10);for(let y=.8;y<h;y+=2.2)box(pipeX,y,z-2.9,.22,.08,.14,rust,false);
}
// Environmental pass: layered road surface, painted lane markings, rubble, cable runs and fortified details.

box(0,.018,1.5,8.5,.035,38,asphalt,false);
for(let z=-16;z<19;z+=4){box(0,.041,z,.12,.012,1.55,paint,false)}
for(const side of [-1,1]){box(side*4.28,.045,1.5,.12,.02,38,paint,false);for(let z=-14;z<17;z+=5){box(side*4.05,.055,z,.34,.025,1.05,warning,false)}}
function rubble(x,z,seed){for(let i=0;i<7;i++){const g=new THREE.DodecahedronGeometry(.12+(i%3)*.075,0),m=new THREE.Mesh(g,debrisMat[(i+seed)%debrisMat.length]);m.position.set(x+Math.sin(i*8+seed)*.8,.12+(i%2)*.07,z+Math.cos(i*5+seed)*.7);m.rotation.set(i*.7,i*1.3,i*.4);m.scale.set(1.5,.55,1);m.castShadow=true;m.receiveShadow=true;scene.add(m)}}
for(const p of [[-8,-8],[7,-9],[-18,2],[17,3],[-5,15],[9,13],[-21,-16],[21,-18]])rubble(p[0],p[1],Math.round(p[0]+p[1]));
// Ground storytelling pass: tire-worn shoulders, drainage channels and impact scars.
{
 const trackMat=mat(0x252c2c,.99),edgeMat=mat(0x242c2d,.92),gravelMat=[mat(0x555b56),mat(0x777365),mat(0x343b39)];
 for(const side of [-1,1]){
  // Recessed drainage runs parallel to the service road, with repeated steel grates.
  box(side*4.72,.025,1.5,.16,.045,37,edgeMat,false);
  for(let z=-16;z<19;z+=2.2){
   box(side*4.72,.052,z,.2,.025,.72,metal,false);
   for(let k=0;k<3;k++)box(side*4.72+(k-1)*.045,.068,z,.012,.012,.62,edgeMat,false);
  }
  // Broken shoulder gravel clusters soften the straight road edge.
  for(let i=0;i<22;i++){
   // Seeded placement keeps the battlefield layout identical between launches.
   const seed=i*12.9898+side*78.233;
   const fract=v=>v-Math.floor(v);
   const x=side*(5.05+fract(Math.sin(seed)*43758.5453)*1.65);
   const z=-17+fract(Math.sin(seed+19.19)*24634.6345)*36;
   const size=.075+fract(Math.sin(seed+7.7)*9631.417)*.15;
   const stone=new THREE.Mesh(new THREE.DodecahedronGeometry(size,0),gravelMat[i%3]);
   stone.position.set(x,.055+size*.12,z);
   stone.rotation.set(fract(Math.sin(seed+2)*91)*2,fract(Math.sin(seed+3)*71)*3,fract(Math.sin(seed+4)*53)*2);
   stone.scale.set(1.5,.48,.85);stone.castShadow=true;stone.receiveShadow=true;scene.add(stone);
  }
 }
 // Twin worn tire paths and broken centerline paint make the approach road less sterile.
 for(const side of [-1,1]){
  const pts=[];for(let i=0;i<=18;i++)pts.push(new THREE.Vector3(side*2.55,.043,18-i*2));
  const curve=new THREE.CatmullRomCurve3(pts);
  const track=new THREE.Mesh(new THREE.TubeGeometry(curve,48,.055,5,false),trackMat);track.receiveShadow=true;scene.add(track);
 }
 // Shallow impact craters with raised fractured rims and scattered fragments.
 for(const [x,z,r] of [[-6,-13,.9],[6,-5,.72],[-16,11,.62],[15,14,.82]]){
  const rim=new THREE.Mesh(new THREE.TorusGeometry(r,.075,7,28),darkConcrete);
  rim.rotation.x=Math.PI/2;rim.position.set(x,.035,z);rim.scale.set(1,.72,1);rim.receiveShadow=true;scene.add(rim);
  const scar=new THREE.Mesh(new THREE.CircleGeometry(r*.83,24),edgeMat);scar.rotation.x=-Math.PI/2;scar.position.set(x,.018,z);scar.receiveShadow=true;scene.add(scar);
  for(let n=0;n<7;n++){
   const shard=new THREE.Mesh(new THREE.DodecahedronGeometry(.07+(n%3)*.035,0),gravelMat[n%3]);
   const a=n*Math.PI*2/7;shard.position.set(x+Math.cos(a)*r*1.18,.08,z+Math.sin(a)*r*.82);shard.rotation.set(a,.4,a*.7);shard.castShadow=true;scene.add(shard);
  }
 }
}
// Uneven earth berms break the flat arena silhouette and create believable terrain shoulders.
{
 const soil=mat(0x4a4b3d,.98),soilFace=mat(0x393f37,.99),rockMats=[mat(0x626052),mat(0x777568),mat(0x343a35)];
 const berms=[[-18,-10,3.8,1.15,5.5],[-19,5,4.2,.82,4.2],[18,-8,4.6,1.05,5.8],[19,10,3.5,.9,4.8],[-10,17,5.2,.62,2.8],[11,18,4.8,.7,3.1]];
 for(let i=0;i<berms.length;i++){
  const [x,z,sx,sy,sz]=berms[i];
  const mound=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),soil);
  mound.position.set(x,sy*.32,z);mound.scale.set(sx,sy,sz);mound.castShadow=true;mound.receiveShadow=true;scene.add(mound);
  const face=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),soilFace);
  face.position.set(x+Math.sign(x)*.25,sy*.22,z+.35);face.scale.set(sx*.92,sy*.72,sz*.9);face.receiveShadow=true;scene.add(face);
  for(let n=0;n<9;n++){
   const a=n*2.399+i*.7,rad=.55+(n%4)*.23;
   const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.12+(n%3)*.055,0),rockMats[n%3]);
   rock.position.set(x+Math.cos(a)*sx*.72*rad,.12+(n%2)*.035,z+Math.sin(a)*sz*.72*rad);
   rock.rotation.set(a*.4,a,a*.7);rock.scale.set(1.5,.55,1);rock.castShadow=true;scene.add(rock);
  }
 }
}
// Small joint guards and layered boot soles improve the soldier silhouette without changing hitboxes.
// Reinforced wall panels, vents and exposed support beams.
for(const [x,z,w] of [[-13,-9,15],[12,-11,13],[0,-22,24]]){for(let xx=x-w*.42;xx<x+w*.45;xx+=3.8){box(xx,3.2,z-.12,.16,6.1,.22,metal);box(xx+.18,1.15,z-.25,.42,.16,.08,warning,false)}}
// Detailed supply pallets and stacked military crates.
for(const [x,z] of [[-18,-3],[18,-4],[-6,12],[8,11]]){box(x,.18,z,2.1,.18,1.45,wood);for(let k=-2;k<=2;k++)box(x+k*.38,.31,z, .08,.12,1.35,metal,false);for(let y=0;y<2;y++){box(x,.55+y*.62,z,1.35,.48,.95,wood);for(let k=-1;k<=1;k++)box(x+k*.42,.55+y*.62,z+.49,.045,.4,.025,metal,false);box(x,.55+y*.62,z+.51,.55,.08,.035,warning,false)}}
// Cable conduits and low utility lamps give the base a lived-in silhouette.
for(let x=-20;x<=20;x+=10){cylinder(x,.14,-6,.055,.055,12,metal,8).rotation.x=Math.PI/2;if(Math.abs(x)===10){const lamp=new THREE.PointLight(0xffb875,3.5,7,2);lamp.position.set(x,2.6,5);scene.add(lamp)}box(x,2.55,5,.18,.12,.18,warning,false)}

// Layered sandbag emplacements: individual staggered bags replace the two flat wall slabs.
{
 const bagGeometry=new THREE.SphereGeometry(1,16,12);
 bagGeometry.scale(.76,.235,.34);
 const bagMesh=new THREE.InstancedMesh(bagGeometry,sandbag,120);
 const dummy=new THREE.Object3D();let index=0;
 for(const wallZ of [-5.5,13]){
  for(let course=0;course<2;course++){
   for(let i=0;i<30;i++){
    const x=-21.75+i*1.5+(course%2)*.75;
    dummy.position.set(x,.25+course*.39,wallZ+(course%2)*.025);
    dummy.rotation.set(0,(i%2?-.035:.035),0);
    dummy.scale.set(1,1,1);dummy.updateMatrix();
    bagMesh.setMatrixAt(index++,dummy.matrix);
   }
  }
 }
 bagMesh.count=index;bagMesh.castShadow=true;bagMesh.receiveShadow=true;
 bagMesh.instanceMatrix.needsUpdate=true;scene.add(bagMesh);
}
// Angled anti-vehicle concrete barriers with reflective hazard bands and steel lifting anchors.
{
 const profile=new THREE.Shape();
 profile.moveTo(-1.9,0);profile.lineTo(1.9,0);profile.lineTo(1.48,1.42);profile.lineTo(-1.48,1.42);profile.closePath();
 const barrierGeometry=new THREE.ExtrudeGeometry(profile,{depth:.9,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.035,bevelThickness:.035});
 barrierGeometry.computeVertexNormals();
 for(const [x,z,r] of [[-8,-2,0],[8,2,.3],[-3,9,-.2],[14,-2,.2],[-15,13,0]]){
  const group=new THREE.Group();group.position.set(x,.035,z-.45);group.rotation.y=r;scene.add(group);
  const body=new THREE.Mesh(barrierGeometry,darkConcrete);body.castShadow=true;body.receiveShadow=true;group.add(body);
  for(const faceZ of [-.045,.945]){
   for(let k=-1;k<=1;k++){
    const stripe=new THREE.Mesh(new THREE.BoxGeometry(.22,.78,.035),warning);
    stripe.position.set(k*1.02,.77,faceZ);stripe.rotation.z=-.28;stripe.castShadow=true;group.add(stripe);
    const inset=new THREE.Mesh(new THREE.BoxGeometry(.045,.84,.04),metal);
    inset.position.set(k*1.02+.13,.75,faceZ);inset.rotation.z=-.28;group.add(inset);
   }
  }
  for(const anchorX of [-1.12,1.12]){
   const foot=new THREE.Mesh(new THREE.BoxGeometry(.24,.12,.2),metal);foot.position.set(anchorX,1.47,.45);group.add(foot);
   const loop=new THREE.Mesh(new THREE.TorusGeometry(.085,.018,7,16),rust);loop.position.set(anchorX,1.57,.45);group.add(loop);
  }
 }
}
for(let i=0;i<10;i++){let x=-17+(i*7.3)%34,z=-19+((i*11)%32);box(x,.65,z,1.25,1.3,1.2,wood);box(x,.66,z,.1,1.32,1.24,metal)}
for(let i=0;i<8;i++){let x=-20+i*5.5;if(i===2)continue;const barrel=cylinder(x,.7,4.5,.48,.48,1.4,rust,20);barrel.userData.kind='barrel';barrel.userData.hp=3;barrel.userData.quest=true;for(let y of [.25,1.12]){let hoop=cylinder(x,y,4.5,.5,.5,.09,metal,20)}}
const lampGlow=new THREE.MeshStandardMaterial({color:0xc9e4f1,emissive:0xaed2e0,emissiveIntensity:1.6,roughness:.4});
for(let i=0;i<7;i++){let x=-18+i*5.8;box(x,2.2,-8,.1,4.4,.1,metal);box(x,4.28,-8,.55,.14,.32,lampGlow,false);if(i%3===0){let lamp=new THREE.SpotLight(0xc9e4f1,38,34,Math.PI/7,.5,1.4);lamp.position.set(x,4.2,-8);lamp.target.position.set(x+3,0,3);scene.add(lamp,lamp.target)}}
// Burning wreck and animated flame light.
const wreck=box(-11,.7,10,4,1.1,2.1,metal);wreck.rotation.y=.24;
const wreckDetail=new THREE.Group();wreckDetail.position.set(-11,0,10);wreckDetail.rotation.y=.24;scene.add(wreckDetail);
const vehiclePart=(geo,material,x,y,z,rx=0,ry=0,rz=0)=>{const mesh=new THREE.Mesh(geo,material);mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);mesh.castShadow=true;mesh.receiveShadow=true;wreckDetail.add(mesh);return mesh;};
const tireMat=mat(0x151a1b,.98,.02),rimMat=mat(0x69716e,.38,.72),lampMat=new THREE.MeshStandardMaterial({color:0xe3c58c,emissive:0x6e4822,emissiveIntensity:.35,roughness:.28});
for(const x of [-1.28,1.28])for(const z of [-1.08,1.08]){
 vehiclePart(new THREE.CylinderGeometry(.43,.43,.25,20),tireMat,x,.43,z,Math.PI/2);
 vehiclePart(new THREE.TorusGeometry(.27,.035,8,20),rimMat,x,.43,z+(z>0?.135:-.135));
 vehiclePart(new THREE.CylinderGeometry(.17,.17,.035,16),rimMat,x,.43,z+(z>0?.145:-.145),Math.PI/2);
 for(let lug=0;lug<6;lug++){const a=lug*Math.PI/3;vehiclePart(new THREE.SphereGeometry(.025,8,6),metal,x+Math.cos(a)*.115,.43+Math.sin(a)*.115,z+(z>0?.17:-.17));}
}
vehiclePart(new THREE.BoxGeometry(2.15,.88,1.72),darkConcrete,-.05,1.48,0);
vehiclePart(new THREE.BoxGeometry(1.9,.08,1.48),metal,-.05,1.94,0);
for(const z of [-.79,.79]){
 vehiclePart(new THREE.BoxGeometry(1.15,.53,.045),glass,-.05,1.5,z);
 vehiclePart(new THREE.BoxGeometry(1.25,.055,.075),metal,-.05,1.79,z);
 vehiclePart(new THREE.BoxGeometry(.12,.08,.12),warning,.72,1.35,z);
}
vehiclePart(new THREE.BoxGeometry(.12,.64,1.55),glass,1.02,1.48,0,0,0,-.12);
vehiclePart(new THREE.BoxGeometry(.13,.14,2.02),metal,2.02,.42,0);
vehiclePart(new THREE.BoxGeometry(.09,.48,1.45),darkConcrete,2.04,.78,0);
for(const z of [-.63,.63])vehiclePart(new THREE.BoxGeometry(.12,.24,.38),lampMat,2.08,.96,z);
for(let k=0;k<7;k++)vehiclePart(new THREE.BoxGeometry(.025,.28,.035),metal,2.105,.69,-.34+k*.115);
vehiclePart(new THREE.BoxGeometry(.12,.16,1.9),metal,-2.02,.4,0);
vehiclePart(new THREE.BoxGeometry(.07,.7,.08),metal,-.9,2.25,.62,0,0,-.12);
vehiclePart(new THREE.CylinderGeometry(.018,.025,.9,8),metal,-.9,2.72,.62,0,0,-.12);
vehiclePart(new THREE.BoxGeometry(.24,.08,.12),warning,-.9,3.15,.62);

const flames=[];
const flameLight=new THREE.PointLight(0xff6b2e,28,13,2);flameLight.position.set(-11,2,10);scene.add(flameLight);
for(let i=0;i<5;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(.32+i*.06,1.3+i*.25,7),new THREE.MeshBasicMaterial({color:i%2?0xff762c:0xffc05a,transparent:true,opacity:.72}));f.position.set(-12+i*.48,1.5,10);f.userData.flame=i;scene.add(f);flames.push(f)}
// Wire coils and poles around the perimeter.
for(let i=0;i<18;i++){const x=-22+i*2.6;const wire=new THREE.Mesh(new THREE.TorusGeometry(.42,.035,5,16),metal);wire.position.set(x,.55,17.5);wire.rotation.y=Math.PI/2;scene.add(wire)}
// A ruined watchtower.
for(const x of [-17,-12])for(const z of [-20,-17])box(x,4,z,.22,8,.22,metal);
box(-14.5,8,-18.5,5.5,.3,4.2,wood);box(-14.5,9,-18.5,5.5,1.7,.25,darkConcrete);
const towerLamp=new THREE.SpotLight(0xe8f2db,65,55,.28,.65,1.2);towerLamp.position.set(-14.5,9.7,-18.5);towerLamp.target.position.set(1,0,0);scene.add(towerLamp,towerLamp.target);

// Watchtower structural pass: braced legs, access ladder, guarded platform and roof canopy.
for(const x of [-17,-12]){
 const braceA=box(x+.95,4.15,-18.5,1.9,.13,.14,rust,false);braceA.rotation.z=-.72;
 const braceB=box(x-.95,4.15,-18.5,1.9,.13,.14,rust,false);braceB.rotation.z=.72;
}
for(const z of [-20,-17]){
 const braceA=box(-14.5,4.1,z+.95,5.1,.12,.12,rust,false);braceA.rotation.z=.72;
 const braceB=box(-14.5,4.1,z-.95,5.1,.12,.12,rust,false);braceB.rotation.z=-.72;
}
// Raised guardrails around the exposed observation deck.
for(const z of [-20.45,-16.55]){
 box(-14.5,8.82,z,5.35,.12,.12,metal,false);
 for(let x=-16.95;x<=-12.05;x+=.82)box(x,8.43,z,.075,.78,.075,rust,false);
}
for(const x of [-17.18,-11.82]){
 box(x,8.82,-18.5,.12,.12,3.75,metal,false);
 for(let z=-20.05;z<=-16.95;z+=.78)box(x,8.43,z,.075,.78,.075,rust,false);
}
// Fixed access ladder on the outer east face.
for(const z of [-19.12,-17.88]){
 cylinder(-11.48,4.05,z,.045,.045,7.25,metal,10);
}
for(let y=.72;y<7.8;y+=.48){
 const rung=cylinder(-11.48,y,-18.5,.027,.027,1.24,rust,8);rung.rotation.x=Math.PI/2;
}
// Weather canopy and corner supports above the observation position.
for(const x of [-16.9,-12.1])for(const z of [-20.2,-16.8])cylinder(x,9.55,z,.055,.055,1.25,metal,8);
box(-14.5,10.18,-18.5,5.45,.14,3.95,wood,false);
box(-14.5,10.27,-18.5,5.25,.045,3.75,darkConcrete,false);
// Small protective cage around the searchlight.
for(const x of [-14.92,-14.08])for(const z of [-18.82,-18.18])cylinder(x,9.65,z,.025,.025,.72,metal,8);
box(-14.5,9.3,-18.5,.92,.045,.72,metal,false);


// Weapon is a detailed first-person 3D assembly attached to the camera.
const weaponRoot=new THREE.Group();camera.add(weaponRoot);weaponRoot.position.set(.30,-.30,-.62);weaponRoot.scale.setScalar(.84);
const weaponHipPosition=new THREE.Vector3(.34,-.32,-.62),weaponAimPosition=new THREE.Vector3(0,-.205,-.50);
const gunMetal=mat(0x20292e,.3,.82),polymer=mat(0x252d2c,.68,.05),rubber=mat(0x111718,.95),brass=mat(0xa77c42,.34,.72);
const shellCasings=[],shellGeometry=new THREE.CylinderGeometry(.012,.012,.052,10),shellMaterial=new THREE.MeshStandardMaterial({color:0xb58a48,metalness:.72,roughness:.28});
const impactSparks=[],sparkGeometry=new THREE.SphereGeometry(.012,6,5),sparkMaterial=new THREE.MeshBasicMaterial({color:0xffc477});
function spawnImpact(point){for(let i=0;i<6;i++){const spark=new THREE.Mesh(sparkGeometry,sparkMaterial);spark.position.copy(point);spark.scale.set(.65,.65,2.4);spark.userData.velocity=new THREE.Vector3((Math.random()-.5)*3,Math.random()*2.5+.35,(Math.random()-.5)*3);spark.userData.life=0;scene.add(spark);impactSparks.push(spark)}while(impactSparks.length>48){const old=impactSparks.shift();scene.remove(old)}}
function ejectShell(){const shell=new THREE.Mesh(shellGeometry,shellMaterial);const origin=weaponRoot.localToWorld(new THREE.Vector3(.14,.025,-.16));shell.position.copy(origin);shell.rotation.set(Math.random()*Math.PI,Math.random()*Math.PI,Math.random()*Math.PI);shell.castShadow=true;scene.add(shell);const right=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion),up=new THREE.Vector3(0,1,0).applyQuaternion(camera.quaternion),forward=new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion);shell.userData.velocity=right.multiplyScalar(1.25+Math.random()*.55).add(up.multiplyScalar(.65+Math.random()*.45)).add(forward.multiplyScalar(-.25+Math.random()*.5));shell.userData.spin=new THREE.Vector3(8+Math.random()*9,5+Math.random()*8,7+Math.random()*10);shell.userData.life=0;shellCasings.push(shell);if(shellCasings.length>24){const old=shellCasings.shift();scene.remove(old)}}
let currentGun=0,weaponMeshes=[],weaponRecoil=0,weaponKickPitch=0,weaponKickYaw=0,weaponSway=0,weaponReload=0,weaponReloadDuration=1.4;
let reloadMagazineGroup=null;
function clearWeapon(){for(const m of weaponMeshes){weaponRoot.remove(m);m.geometry?.dispose()}weaponMeshes=[];if(reloadMagazineGroup){weaponRoot.remove(reloadMagazineGroup);reloadMagazineGroup=null}}
function gunPart(geo,material,x,y,z,rx=0,ry=0,rz=0){let m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;weaponRoot.add(m);weaponMeshes.push(m);return m}
function makeWeapon(){
 clearWeapon();
 const add=(geo,ma,x,y,z,rx=0,ry=0,rz=0)=>gunPart(geo,ma,x,y,z,rx,ry,rz);
 const box=(ma,x,y,z,w,h,d,rz=0)=>add(new THREE.BoxGeometry(w,h,d),ma,x,y,z,0,0,rz);
 const cyl=(ma,x,y,z,r1,r2,len,rz=Math.PI/2)=>add(new THREE.CylinderGeometry(r1,r2,len,18),ma,x,y,z,rz);
 const tor=(ma,x,y,z,r,t)=>add(new THREE.TorusGeometry(r,t,8,24),ma,x,y,z,Math.PI/2);
 const m4=currentGun===0,shot=currentGun===1,ak=currentGun===2,sniper=currentGun===3;
 const woodMat=mat(ak?0x67442a:0x342f27,.72,.08),dark=mat(0x111719,.82,.12),steel=mat(0x485258,.28,.88),edge=mat(0x758087,.32,.72);
 // Receiver and upper/lower receiver have separate bevel-like layered shells.
 box(gunMetal,0,0,-.03,.19,.17,.48);
 box(steel,0,.075,-.08,.185,.055,.39);
 box(dark,0,-.095,-.045,.15,.045,.37);
 box(polymer,0,-.15,.12,.105,.25,.16,-.12); // pistol grip
 box(dark,0,-.27,.13,.12,.035,.17);
 // Ejection port, selector, pins, trigger guard and trigger.
 box(dark,.101,.025,-.13,.012,.055,.16);
 box(edge,.109,.025,-.13,.006,.027,.105);
 for(const z of [-.2,-.02,.12])add(new THREE.CylinderGeometry(.014,.014,.012,12),edge,.101,-.035,z,0,0,Math.PI/2);
 add(new THREE.TorusGeometry(.075,.009,8,20),steel,0,-.115,.025,Math.PI/2);
 box(edge,0,-.12,-.005,.018,.075,.025,-.18);
 // Rear stock differs by platform.
 if(m4){
  box(polymer,0,-.005,.39,.13,.13,.42);
  box(dark,0,-.005,.55,.16,.16,.13);
  box(edge,0,-.005,.28,.035,.035,.22);
  box(polymer,0,-.005,.66,.14,.18,.07);
 }else if(ak){
  box(woodMat,0,-.005,.39,.13,.12,.4);
  box(woodMat,0,-.02,.58,.15,.17,.14);
  box(dark,0,-.1,.28,.11,.1,.16);
 }else if(shot){
  box(polymer,0,-.01,.42,.16,.15,.44);
  box(rubber,0,-.015,.62,.17,.18,.1);
 }else{
  box(polymer,0,-.005,.42,.13,.14,.48);
  box(rubber,0,-.01,.64,.15,.18,.09);
  box(edge,0,.06,.28,.025,.025,.28);
 }
 // Detachable magazine is its own animated assembly; shotgun retains its fixed tube.
 if(m4||ak||sniper){
  reloadMagazineGroup=new THREE.Group();weaponRoot.add(reloadMagazineGroup);
  const magBox=(ma,x,y,z,w,h,d,rz=0)=>{const part=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),ma);part.position.set(x,y,z);part.rotation.z=rz;part.castShadow=true;part.receiveShadow=true;reloadMagazineGroup.add(part)};
  if(m4){
   // Layered magazine shell, raised ribs, witness slots and reinforced floorplate.
   magBox(polymer,0,-.25,-.08,.105,.29,.14,-.09);
   magBox(dark,0,-.4,-.09,.115,.028,.155,-.09);
   magBox(edge,0,-.105,-.08,.11,.018,.145,-.09);
   for(let i=0;i<5;i++){
    magBox(dark,0,-.17-i*.043,-.006,.092,.009,.008,-.09);
    magBox(edge,.056,-.20-i*.042,-.08,.008,.012,.095);
   }
   for(let i=0;i<3;i++)magBox(dark,.054,-.18-i*.075,-.145,.006,.025,.012,-.09);
  }else if(ak){
   // Angled overlapping plates suggest the characteristic curved magazine profile.
   for(let i=0;i<5;i++){
    const z=-.08-i*.022,y=-.23-i*.027;
    magBox(woodMat,0,y,z,.115,.075,.105,-.17);
    magBox(edge,.059,y,z,.008,.045,.075,-.17);
   }
   magBox(dark,0,-.36,-.18,.125,.028,.115,-.17);
   magBox(edge,0,-.12,-.045,.12,.018,.12,-.17);
  }else{
   magBox(polymer,0,-.23,-.08,.11,.27,.14);
   magBox(dark,0,-.37,-.08,.12,.025,.15);
  }
  reloadMagazineGroup.userData.baseY=0;reloadMagazineGroup.userData.baseZ=0;
 }else if(shot){
  cyl(steel,0,-.035,-.43,.043,.043,.78);
  for(let i=0;i<3;i++)tor(dark,0,-.035,-.2-i*.18,.044,.008);
  box(polymer,0,-.16,-.35,.13,.13,.25);
 }
 // Handguard and barrel shroud.
 if(m4||ak){
  const hand=m4?polymer:woodMat;
  box(hand,0,.005,-.47,.17,.13,.56);
  for(let side of [-1,1]){
   box(dark,side*.088,.005,-.47,.012,.075,.48);
   for(let i=0;i<7;i++)box(edge,side*.096,.005,-.27-i*.06,.008,.012,.025);
  }
  for(let i=0;i<5;i++)box(dark,0,.078,-.27-i*.09,.11,.012,.018);
  box(steel,0,.005,-.78,.085,.085,.08);
 }else if(shot){
  box(polymer,0,.005,-.42,.15,.14,.45);
  box(rubber,0,-.095,-.43,.17,.045,.32);
  for(let i=0;i<5;i++)box(dark,0,-.095,-.3-i*.06,.17,.012,.012);
 }else{
  box(polymer,0,.005,-.48,.13,.12,.54);
  for(let side of [-1,1])box(dark,side*.069,.005,-.48,.009,.09,.5);
 }
 // Barrel, stepped muzzle and front sight.
 const barrelLen=shot?1.02:sniper?1.35:.72;
 cyl(steel,0,.025,-.83,.025,.031,barrelLen);
 cyl(dark,0,.025,-.83-barrelLen/2,.038,.038,.12);
 tor(edge,0,.025,-.83-barrelLen/2,.038,.006);
 if(!shot){
  box(steel,0,.105,-.83,.055,.07,.055);
  box(dark,0,.15,-.83,.022,.045,.025);
 }
 // Top Picatinny rail with repeated transverse slots.
 box(dark,0,.112,-.24,.09,.025,.85);
 for(let i=0;i<15;i++)box(edge,0,.132,-.63+i*.055,.095,.012,.018);
 // Platform-specific optic, scope and sights.
 if(sniper){
  cyl(dark,0,.235,-.25,.067,.067,.47,Math.PI/2);
  cyl(steel,0,.235,-.49,.085,.085,.07,Math.PI/2);
  cyl(steel,0,.235,-.01,.085,.085,.07,Math.PI/2);
  cyl(dark,0,.235,-.25,.043,.043,.5,Math.PI/2);
  box(edge,0,.17,-.25,.07,.035,.12);
  box(dark,0,.15,-.25,.1,.04,.17);
  // Bolt handle and cheek rest.
  cyl(edge,.12,.02,-.12,.018,.018,.16,0);
  add(new THREE.SphereGeometry(.027,12,10),dark,.12,.02,-.2);
  box(rubber,0,.105,.42,.14,.055,.22);
  // Bipod legs.
  for(let side of [-1,1]){
   add(new THREE.CylinderGeometry(.012,.018,.32,10),steel,side*.07,-.16,-.62,0,0,side*.22);
   add(new THREE.CylinderGeometry(.02,.02,.06,10),dark,side*.105,-.31,-.66);
  }
 }else if(m4){
  box(dark,0,.19,.02,.055,.045,.12);
  box(steel,0,.22,.02,.018,.035,.025);
  box(dark,0,.19,-.73,.04,.055,.08);
  box(steel,0,.22,-.73,.018,.04,.025);
  // Compact red-dot optic with hood.
  add(new THREE.CylinderGeometry(.045,.045,.12,18),dark,0,.205,-.22,Math.PI/2);
  add(new THREE.TorusGeometry(.046,.008,8,24),edge,0,.205,-.28,Math.PI/2);
  box(dark,0,.15,-.22,.08,.025,.15);
 }else if(ak){
  box(steel,0,.18,-.05,.04,.09,.07);
  box(dark,0,.22,-.05,.018,.035,.025);
  box(steel,0,.16,-.76,.04,.07,.06);
 }else{
  box(steel,0,.18,-.13,.045,.1,.08);
  box(dark,0,.23,-.13,.018,.04,.025);
 }
 // Sling swivel points and small fasteners.
 for(const side of [-1,1]){
  add(new THREE.TorusGeometry(.025,.006,6,14),steel,side*.085,-.075,.36,Math.PI/2);
  add(new THREE.CylinderGeometry(.012,.012,.009,10),edge,side*.101,.025,-.04,0,0,Math.PI/2);
 }
}

makeWeapon();

// First-person tactical arms: compact forearms terminate at the rifle's support handguard and pistol grip.
const weaponHands=new THREE.Group();weaponRoot.add(weaponHands);weaponHands.position.set(-.035,.04,.015);
const sleeveMat=mat(0x343f38,.9),sleeveEdge=mat(0x7d806b,.78),gloveMat=mat(0x252d29,.94),glovePad=mat(0x626d5e,.82),stitchMat=mat(0xc0ad7d,.82);
let handBuildTarget=weaponHands;
function handLimb(a,b,r,material){
 const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
 const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(r,Math.max(.05,delta.length()-r*2),7,12),material);
 mesh.position.copy(start).add(end).multiplyScalar(.5);
 mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
 mesh.castShadow=true;mesh.receiveShadow=true;handBuildTarget.add(mesh);return mesh;
}
function handPart(geo,material,pos,scale,rotation=0){
 const mesh=new THREE.Mesh(geo,material);mesh.position.set(...pos);mesh.scale.set(...scale);mesh.rotation.z=rotation;mesh.castShadow=true;mesh.receiveShadow=true;handBuildTarget.add(mesh);return mesh;
}
// Left support hand: independently grouped so it can reach the magazine during reload.
const supportHandGroup=new THREE.Group();weaponHands.add(supportHandGroup);handBuildTarget=supportHandGroup;
handLimb([.45,-.60,-.22],[-.02,-.08,-.43],.064,sleeveMat);
handPart(new THREE.TorusGeometry(.067,.011,8,20),sleeveEdge,[-.02,-.085,-.405],[1,1,1],-.42);
handPart(new THREE.SphereGeometry(1,20,16),gloveMat,[-.04,-.02,-.435],[.105,.075,.12],-.12);
handPart(new THREE.SphereGeometry(1,16,12),glovePad,[-.04,-.065,-.405],[.082,.024,.09],-.12);
for(let i=0;i<4;i++){
 const x=-.10+i*.037;
 handPart(new THREE.CapsuleGeometry(.016,.075,4,9),gloveMat,[x,-.075,-.355],[1,1,1],Math.PI/2);
 handPart(new THREE.BoxGeometry(.025,.012,.025),glovePad,[x,-.058,-.395],[1,1,1],-.08);
}
// Right firing hand: remains anchored to the pistol grip while the support hand reloads.
handBuildTarget=weaponHands;
handLimb([.59,-.74,.40],[.075,-.20,.075],.064,sleeveMat);
handPart(new THREE.TorusGeometry(.067,.011,8,20),sleeveEdge,[.075,-.21,.095],[1,1,1],.48);
handPart(new THREE.SphereGeometry(1,20,16),gloveMat,[.045,-.15,.065],[.105,.078,.105],.12);
handPart(new THREE.SphereGeometry(1,16,12),glovePad,[.05,-.195,.09],[.082,.024,.082],.12);
for(let i=0;i<4;i++){
 const x=-.015+i*.034;
 const fingerY=-.195+(i===0?.012:i===3?-.006:0);
 const fingerZ=.14-(i===0?.018:i===3?.012:0);
 handPart(new THREE.CapsuleGeometry(.015,.052,5,10),gloveMat,[x,fingerY,fingerZ],[1,1,1],Math.PI/2);
 handPart(new THREE.SphereGeometry(.014,10,8),gloveMat,[x+.012,fingerY,fingerZ-.025],[1,1,1]);
 handPart(new THREE.BoxGeometry(.023,.01,.022),glovePad,[x,fingerY+.018,fingerZ-.028],[1,1,1],.08);
}
// Trigger finger is separated from the curled grip fingers and reaches the trigger guard.
handPart(new THREE.CapsuleGeometry(.013,.052,5,10),gloveMat,[-.045,-.145,.025],[1,1,1],.30);
handPart(new THREE.SphereGeometry(.014,10,8),glovePad,[-.035,-.13,.005],[1,1,1]);
// Thumb wraps across the front edge of the pistol grip.
handPart(new THREE.CapsuleGeometry(.018,.075,5,10),gloveMat,[.125,-.155,.105],[1,1,1],-.62);
handPart(new THREE.SphereGeometry(.018,10,8),glovePad,[.105,-.125,.075],[1,1,1]);
// Reinforced knuckle guards, stitched panels, and cuff tabs.
for(let i=0;i<3;i++){
 handPart(new THREE.BoxGeometry(.025,.009,.04),stitchMat,[.085+i*.032,-.095,-.405],[1,1,1],-.12);
 handPart(new THREE.BoxGeometry(.025,.009,.035),stitchMat,[-.005+i*.032,-.10,.065],[1,1,1],.12);
}
handPart(new THREE.BoxGeometry(.13,.025,.035),sleeveEdge,[.15,-.235,-.345],[1,1,1],-.42);
handPart(new THREE.BoxGeometry(.13,.025,.035),sleeveEdge,[.075,-.24,.155],[1,1,1],.48);

// Enemy models are actual articulated mesh groups.
const enemies=[];
const enemyMats={skin:mat(0x9b7865),helmet:mat(0x27383a),vest:mat(0x46554b),pants:mat(0x303a38),heavy:mat(0x75694f),scout:mat(0x344c63),boss:mat(0x702e32)};
const npcWhite=mat(0xd9dedb,.72,.08),npcShade=mat(0x879397),npcAccent=mat(0xb8c2c2,.58,.2);
function makeWhiteboxNPC(x,z,role){
 const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
 const p=(geo,ma,x,y,z,rx=0,rz=0)=>{const m=new THREE.Mesh(geo,ma);m.position.set(x,y,z);m.rotation.x=rx;m.rotation.z=rz;m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
 const e=(ma,x,y,z,sx,sy,sz)=>{const m=p(new THREE.SphereGeometry(1,18,14),ma,x,y,z);m.scale.set(sx,sy,sz);return m};
 const c=(ma,x,y,z,r,len,rz=0)=>p(new THREE.CapsuleGeometry(r,len,6,12),ma,x,y,z,0,rz);
 // Proportioned human body, separated limbs and visible joints.
 e(npcShade,0,.91,0,.22,.14,.14);c(npcWhite,0,1.31,0,.25,.55);e(npcAccent,0,1.61,0,.29,.18,.17);
 p(new THREE.CylinderGeometry(.07,.08,.12,14),npcShade,0,1.78,0);
 e(npcWhite,0,1.96,.01,.145,.18,.14);
 p(new THREE.SphereGeometry(.17,20,14,0,Math.PI*2,0,Math.PI*.6),npcShade,0,2.08,0);
 p(new THREE.TorusGeometry(.145,.018,8,24),npcAccent,0,2.04,0);
 // Face planes, eye line, nose bridge and helmet retention hardware.
 e(npcShade,-.052,1.985,.139,.018,.014,.012);e(npcShade,.052,1.985,.139,.018,.014,.012);
 e(npcAccent,0,1.945,.151,.018,.035,.018);
 p(new THREE.BoxGeometry(.075,.012,.012),npcShade,0,1.91,.143);
 p(new THREE.CapsuleGeometry(.012,.19,4,8),npcShade,0,1.86,.105);
 p(new THREE.BoxGeometry(.025,.12,.025),metal,-.145,1.88,.005);
 p(new THREE.BoxGeometry(.025,.12,.025),metal,.145,1.88,.005);
 p(new THREE.BoxGeometry(.09,.035,.045),metal,0,2.14,.145);
 p(new THREE.BoxGeometry(.025,.12,.045),npcShade,-.115,2.08,.035);
 p(new THREE.BoxGeometry(.025,.12,.045),npcShade,.115,2.08,.035);
 const arms=[];
 for(const side of [-1,1]){
  e(npcAccent,side*.31,1.59,0,.12,.14,.13);
  const upper=c(npcWhite,side*.38,1.37,.01,.075,.27,side*.16);
  e(npcShade,side*.43,1.17,.02,.07,.07,.07);
  const fore=c(npcWhite,side*.46,1.02,.04,.065,.23,-side*.12);
  e(npcShade,side*.47,.86,.08,.07,.075,.08);arms.push({upper,fore});
  e(npcShade,side*.145,.55,0,.105,.12,.12);c(npcWhite,side*.145,.36,0,.085,.34);
  p(new THREE.BoxGeometry(.19,.12,.32),npcShade,side*.145,.105,-.035);
 }
 // Plate carrier, straps, pouches, belt, backpack and rolled bedroll.
 p(new THREE.CapsuleGeometry(.255,.37,5,12),npcAccent,0,1.34,.145);
 p(new THREE.BoxGeometry(.28,.12,.035),npcShade,0,1.53,.292);
 for(let i=-1;i<=1;i++)p(new THREE.BoxGeometry(.075,.12,.035),npcWhite,i*.09,1.31,.294);
 p(new THREE.BoxGeometry(.46,.09,.29),npcShade,0,1.02,0);
 p(new THREE.BoxGeometry(.34,.48,.16),npcShade,0,1.34,-.19);
 p(new THREE.CylinderGeometry(.075,.075,.36,12),npcAccent,0,1.62,-.29,Math.PI/2);
 for(const side of [-1,1]){p(new THREE.BoxGeometry(.12,.18,.12),npcAccent,side*.25,1.18,.04);p(new THREE.BoxGeometry(.1,.18,.12),npcShade,side*.24,1.04,.17)}
 if(role==='commander'){p(new THREE.BoxGeometry(.22,.16,.06),npcWhite,0,1.68,.19);p(new THREE.CylinderGeometry(.025,.025,.32,8),npcAccent,.22,1.62,-.03,0,-.18)}
 else if(role==='medic'){p(new THREE.BoxGeometry(.22,.28,.12),npcAccent,.27,1.1,.02);p(new THREE.BoxGeometry(.07,.28,.025),npcWhite,.27,1.1,.09);p(new THREE.BoxGeometry(.22,.07,.025),npcWhite,.27,1.1,.09)}
 else if(role==='engineer'){p(new THREE.BoxGeometry(.13,.2,.12),npcShade,-.27,1.12,.03);p(new THREE.CylinderGeometry(.035,.035,.38,8),npcAccent,-.34,1.35,.05,0,-.25)}
 else{p(new THREE.BoxGeometry(.18,.22,.12),npcShade,.27,1.12,-.02);p(new THREE.CylinderGeometry(.035,.035,.32,8),npcAccent,.32,1.44,-.05,0,-.2)}
 // Readable soldier equipment: helmet rails, chin strap, eye protection and segmented armor.
 const trim=mat(0x263331,.58,.28),fabric=mat(0x596452,.94),lens=new THREE.MeshStandardMaterial({color:0x9bb5b5,metalness:.48,roughness:.2});
 for(const side of [-1,1]){
  p(new THREE.BoxGeometry(.055,.12,.17),trim,side*.145,1.98,-.015);
  p(new THREE.CylinderGeometry(.038,.038,.035,12),metal,side*.17,1.96,0,Math.PI/2);
  p(new THREE.BoxGeometry(.055,.045,.06),lens,side*.058,1.99,.132);
  p(new THREE.BoxGeometry(.045,.19,.045),trim,side*.205,1.43,.13,0,side*.12);
  p(new THREE.BoxGeometry(.065,.19,.045),fabric,side*.145,.56,.115,0,side*.08);
  p(new THREE.BoxGeometry(.13,.045,.22),rubber,side*.145,.075,.02);
  p(new THREE.BoxGeometry(.09,.055,.045),metal,side*.145,1.12,.245);
 }
 p(new THREE.BoxGeometry(.19,.035,.025),trim,0,1.79,.115);
 p(new THREE.BoxGeometry(.035,.13,.025),trim,0,1.91,.145);
 // Chest webbing, buckle plates and reinforced utility pouches.
 for(const side of [-1,1]){
  // Raised shoulder caps, forearm guards and reinforced knee/boot plates.
  const shoulder=p(new THREE.SphereGeometry(1,14,10),npcAccent,side*.34,1.58,.015);shoulder.scale.set(.145,.105,.15);
  p(new THREE.BoxGeometry(.105,.21,.13),trim,side*.455,1.015,.09,0,side*.1);
  p(new THREE.BoxGeometry(.12,.055,.14),metal,side*.145,.57,.125);
  p(new THREE.BoxGeometry(.16,.075,.19),npcShade,side*.145,.39,.01);
  const strap=p(new THREE.BoxGeometry(.055,.48,.035),fabric,side*.145,1.38,.325,0,side*.13);
  p(new THREE.BoxGeometry(.07,.07,.025),metal,side*.145,1.37,.35);
  for(let k=0;k<2;k++){p(new THREE.BoxGeometry(.105,.13,.075),fabric,side*.19,1.19-k*.17,.345);p(new THREE.BoxGeometry(.075,.025,.012),metal,side*.19,1.22-k*.17,.387)}
 }
 p(new THREE.BoxGeometry(.12,.1,.035),metal,0,1.08,.31);
 // Soft armor contours, stitching, radio cable and utility hardware.
 const chestShell=p(new THREE.SphereGeometry(1,20,14),npcShade,0,1.34,.292);chestShell.scale.set(.205,.205,.052);
 for(const side of [-1,1]){
  p(new THREE.BoxGeometry(.028,.34,.026),trim,side*.115,1.37,.326,0,side*.12);
  p(new THREE.BoxGeometry(.055,.045,.035),metal,side*.115,1.54,.342);
  p(new THREE.BoxGeometry(.13,.09,.09),fabric,side*.28,.91,.12,0,side*.08);
  p(new THREE.BoxGeometry(.11,.025,.025),metal,side*.28,.94,.17);
 }
 p(new THREE.TorusGeometry(.035,.009,6,14),metal,-.29,1.58,.03,Math.PI/2);
 p(new THREE.CylinderGeometry(.012,.012,.34,8),trim,-.29,1.75,.04,0,0);
 p(new THREE.BoxGeometry(.16,.055,.025),npcWhite,0,1.12,.305);
 p(new THREE.BoxGeometry(.08,.04,.025),metal,0,1.12,.326);
 p(new THREE.BoxGeometry(.16,.23,.08),trim,-.29,1.48,-.01);
 p(new THREE.CylinderGeometry(.012,.012,.28,8),metal,-.29,1.72,-.02,0,0);
 // Small role marker on the upper chest.
 p(new THREE.BoxGeometry(.12,.07,.018),role==='medic'?npcWhite:npcShade,.03,1.58,.33);
 g.userData.npcRole=role;g.userData.limbs=arms;return g;
}
const baseNPCs=[makeWhiteboxNPC(-10,-10,'commander'),makeWhiteboxNPC(14,-10,'medic'),makeWhiteboxNPC(-18,8,'engineer'),makeWhiteboxNPC(17,10,'guard')];
function limb(parent,material,w,h,d,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
function makeEnemy(x,z,type='rifle'){
 const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
 const boss=type==='renpengcheng',heavy=type==='heavy',scout=type==='scout',uniform=boss?enemyMats.boss:heavy?enemyMats.heavy:scout?enemyMats.scout:enemyMats.vest;
 const p=(geo,ma,x,y,z,rx=0,rz=0)=>{const m=new THREE.Mesh(geo,ma);m.position.set(x,y,z);m.rotation.x=rx;m.rotation.z=rz;m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
 const e=(ma,x,y,z,sx,sy,sz)=>{const m=p(new THREE.SphereGeometry(1,18,14),ma,x,y,z);m.scale.set(sx,sy,sz);return m};
 const c=(ma,x,y,z,r,len,rz=0)=>p(new THREE.CapsuleGeometry(r,len,5,12),ma,x,y,z,0,rz);
 c(uniform,0,1.28,0,heavy?.34:.27,heavy?.72:.58);
 e(enemyMats.skin,0,1.91,.01,.145,.18,.14);
 p(new THREE.SphereGeometry(.18,20,14,0,Math.PI*2,0,Math.PI*.62),enemyMats.helmet,0,2.06,0);
 p(new THREE.TorusGeometry(.15,.018,8,24),gunMetal,0,2.02,0);
 e(gunMetal,0,1.98,.14,.07,.045,.045);
 // Facial silhouette under the helmet: eyes, nose, jaw guard and NVG mount.
 e(enemyMats.skin,-.052,1.925,.137,.022,.014,.012);e(enemyMats.skin,.052,1.925,.137,.022,.014,.012);
 e(enemyMats.skin,0,1.89,.15,.018,.035,.018);
 p(new THREE.BoxGeometry(.12,.045,.035),enemyMats.heavy,0,1.84,.145);
 p(new THREE.BoxGeometry(.17,.045,.08),gunMetal,0,1.79,.09);
 p(new THREE.BoxGeometry(.085,.035,.055),metal,0,2.15,.13);
 p(new THREE.BoxGeometry(.025,.11,.045),gunMetal,-.13,2.08,.015);
 p(new THREE.BoxGeometry(.025,.11,.045),gunMetal,.13,2.08,.015);
 const makePivotLimb=(ma,x,y,r,len)=>{const pivot=new THREE.Group();pivot.position.set(x,y,0);g.add(pivot);const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,5,12),ma);mesh.position.y=-len*.43;mesh.castShadow=true;mesh.receiveShadow=true;pivot.add(mesh);return pivot};
 const armL=makePivotLimb(uniform,-.39,1.55,.085,.37),armR=makePivotLimb(uniform,.39,1.55,.085,.37);
 const legL=makePivotLimb(enemyMats.pants,-.16,.78,.105,.48),legR=makePivotLimb(enemyMats.pants,.16,.78,.105,.48);
 // Rounded elbow and knee articulation hides hard capsule intersections during movement.
 for(const side of [-1,1]){
  const elbow=new THREE.Mesh(new THREE.SphereGeometry(.092,14,10),gunMetal);
  elbow.position.set(side*.43,1.25,.045);elbow.scale.set(1,.78,.82);elbow.castShadow=true;g.add(elbow);
  const knee=new THREE.Mesh(new THREE.SphereGeometry(.112,14,10),enemyMats.heavy);
  knee.position.set(side*.16,.59,.09);knee.scale.set(1,.82,.72);knee.castShadow=true;g.add(knee);
  const sole=new THREE.Mesh(new THREE.BoxGeometry(.17,.045,.31),rubber);
  sole.position.set(side*.16,.045,.045);sole.castShadow=true;g.add(sole);
 }
 for(const side of [-1,1]){const boot=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),rubber);boot.scale.set(.13,.09,.23);boot.position.set(side*.16,.105,.025);boot.castShadow=true;g.add(boot);e(metal,side*.16,.58,.13,.12,.13,.055);e(uniform,side*.39,1.57,0,.14,.15,.14);e(metal,side*.42,1.34,.1,.09,.11,.07);e(enemyMats.skin,side*.4,1.06,.07,.065,.075,.065)}
 // Tactical vest, segmented magazine pouches, belt, radio and backpack.
 p(new THREE.CapsuleGeometry(heavy?.31:.25,.38,5,12),heavy?enemyMats.heavy:gunMetal,0,1.31,.17);
 p(new THREE.BoxGeometry(.32,.1,.055),metal,0,1.48,.31);
 for(let k=-1;k<=1;k++)p(new THREE.BoxGeometry(.075,.13,.045),gunMetal,k*.105,1.27,.31);
 p(new THREE.BoxGeometry(.34,.48,.17),enemyMats.pants,0,1.31,-.19);
 p(new THREE.CylinderGeometry(.07,.07,.34,12),enemyMats.heavy,0,1.62,-.28,Math.PI/2);
 p(new THREE.BoxGeometry(.11,.18,.09),enemyMats.heavy,-.3,1.15,.02);
 p(new THREE.CylinderGeometry(.022,.022,.3,8),gunMetal,-.31,1.52,-.02,0,-.15);
 // Clearly readable rifle: stock, receiver, curved magazine, handguard, barrel, muzzle and sights.
 p(new THREE.BoxGeometry(.12,.12,.27),wood,.2,1.38,.22);
 p(new THREE.BoxGeometry(.11,.13,.38),gunMetal,.2,1.38,.02);
 p(new THREE.BoxGeometry(.085,.2,.13),polymer,.2,1.23,.05,-.12);
 p(new THREE.BoxGeometry(.075,.1,.28),polymer,.2,1.38,-.27);
 p(new THREE.CylinderGeometry(.025,.025,.62,12),gunMetal,.2,1.4,-.69,Math.PI/2);
 p(new THREE.CylinderGeometry(.04,.04,.07,12),rubber,.2,1.4,-1.02,Math.PI/2);
 p(new THREE.BoxGeometry(.045,.06,.08),gunMetal,.2,1.49,-.43);
 if(heavy){p(new THREE.CapsuleGeometry(.37,.55,5,12),enemyMats.heavy,0,1.35,.12);e(metal,0,2.14,0,.24,.19,.2)}
 if(boss){p(new THREE.BoxGeometry(.58,.13,.38),mat(0xe3a15e),0,1.62,.2);e(mat(0xc33d32),0,2.18,0,.23,.12,.2)}
 // Field gear pass: helmet headset, eye protection, armor seams, magazine retention and knee guards.
 const gear=mat(0x202b2b,.62,.32),cloth=mat(0x68705e,.96),glassLens=new THREE.MeshStandardMaterial({color:0x789b9d,metalness:.55,roughness:.2});
 for(const side of [-1,1]){
  // Layered shoulder armor, elbow caps, forearm guards and reinforced knees.
  const cap=p(new THREE.SphereGeometry(1,14,10),heavy?enemyMats.heavy:gear,side*.37,1.57,.015);cap.scale.set(.155,.12,.15);
  p(new THREE.BoxGeometry(.12,.18,.14),gear,side*.43,1.29,.08,0,side*.12);
  p(new THREE.BoxGeometry(.12,.22,.13),cloth,side*.43,1.08,.08,0,side*.1);
  p(new THREE.BoxGeometry(.18,.12,.09),metal,side*.16,.76,.13);
  p(new THREE.BoxGeometry(.16,.07,.12),rubber,side*.16,.68,.12);
  p(new THREE.BoxGeometry(.055,.13,.16),gear,side*.15,1.96,-.005);
  p(new THREE.CylinderGeometry(.039,.039,.035,12),metal,side*.18,1.96,.005,Math.PI/2);
  p(new THREE.BoxGeometry(.052,.045,.065),glassLens,side*.06,1.99,.13);
  p(new THREE.BoxGeometry(.045,.17,.045),gear,side*.22,1.4,.12,0,side*.12);
  p(new THREE.BoxGeometry(.18,.13,.07),cloth,side*.16,.59,.12);
  p(new THREE.BoxGeometry(.19,.045,.08),gear,side*.16,.51,.15);
  p(new THREE.BoxGeometry(.14,.045,.25),rubber,side*.16,.065,.04);
  p(new THREE.BoxGeometry(.11,.07,.025),metal,side*.16,1.16,.33);
  for(let k=0;k<2;k++){
   p(new THREE.BoxGeometry(.105,.13,.07),cloth,side*.19,1.24-k*.17,.36);
   p(new THREE.BoxGeometry(.075,.022,.014),metal,side*.19,1.28-k*.17,.402);
  }
  p(new THREE.BoxGeometry(.055,.42,.035),gear,side*.13,1.36,.33,0,side*.12);
 }
 p(new THREE.BoxGeometry(.2,.035,.025),gear,0,1.79,.12);
 p(new THREE.BoxGeometry(.14,.09,.045),metal,0,1.07,.33);
 // Contoured front armor, shoulder webbing clips, radio cable and utility belt hardware.
 const chestShell=p(new THREE.SphereGeometry(1,20,14),heavy?enemyMats.heavy:gear,0,1.31,.304);chestShell.scale.set(.205,.19,.055);
 for(const side of [-1,1]){
  p(new THREE.BoxGeometry(.027,.34,.026),gear,side*.12,1.36,.328,0,side*.13);
  p(new THREE.BoxGeometry(.055,.045,.035),metal,side*.12,1.54,.345);
  p(new THREE.BoxGeometry(.14,.1,.09),cloth,side*.29,.91,.13,0,side*.08);
  p(new THREE.BoxGeometry(.12,.025,.025),metal,side*.29,.94,.18);
 }
 p(new THREE.TorusGeometry(.034,.009,6,14),metal,-.29,1.58,.03,Math.PI/2);
 p(new THREE.CylinderGeometry(.012,.012,.34,8),gear,-.29,1.75,.04);
 p(new THREE.BoxGeometry(.16,.055,.025),gear,0,1.12,.315);
 p(new THREE.BoxGeometry(.08,.04,.025),metal,0,1.12,.337);
 p(new THREE.BoxGeometry(.13,.2,.1),gear,-.29,1.43,-.015);
 p(new THREE.CylinderGeometry(.012,.012,.32,8),metal,-.29,1.65,-.03,0,0);
 // Additional soft-profile field kit breaks the remaining blocky silhouette.
 const pack=p(new THREE.CapsuleGeometry(.16,.34,6,12),gear,0,1.38,-.255);pack.scale.set(1.05,1.08,.72);
 p(new THREE.BoxGeometry(.25,.055,.12),cloth,0,1.57,-.22);
 for(const side of [-1,1]){
  p(new THREE.CapsuleGeometry(.055,.2,5,10),cloth,side*.205,1.35,-.17,0,side*.08);
  p(new THREE.BoxGeometry(.105,.19,.09),gear,side*.235,1.02,.015,0,side*.12);
  p(new THREE.BoxGeometry(.13,.09,.11),metal,side*.235,.96,.07);
  p(new THREE.SphereGeometry(.085,12,10),rubber,side*.43,1.0,.075);
  // Reinforced boot toe and heel tread, visible at ground level.
  p(new THREE.BoxGeometry(.19,.055,.29),gear,side*.16,.045,.085);
 }
 // Chest radio screen, antenna and a curved cable routed to the shoulder.
 p(new THREE.BoxGeometry(.105,.16,.065),gear,-.285,1.53,.245);
 p(new THREE.BoxGeometry(.07,.055,.012),glassLens,-.285,1.57,.282);
 p(new THREE.CylinderGeometry(.009,.014,.24,8),metal,-.32,1.75,.19,0,0,-.12);
 const radioCable=new THREE.CatmullRomCurve3([new THREE.Vector3(-.29,1.48,.28),new THREE.Vector3(-.36,1.58,.22),new THREE.Vector3(-.35,1.72,.12),new THREE.Vector3(-.3,1.79,.03)]);
 const cableMesh=new THREE.Mesh(new THREE.TubeGeometry(radioCable,12,.012,5,false),rubber);cableMesh.castShadow=true;g.add(cableMesh);
 // Boss keeps a distinctive command marker; scouts carry a compact contrasting shoulder tab.
 if(boss)p(new THREE.BoxGeometry(.2,.08,.025),mat(0xe2a04f,.55,.25),0,1.72,.35);
 else if(scout)p(new THREE.BoxGeometry(.12,.08,.025),glassLens,.29,1.56,.12);
 const hpbg=p(new THREE.PlaneGeometry(boss?1.5:1,.09),new THREE.MeshBasicMaterial({color:0x160c0b,side:THREE.DoubleSide}),0,2.5,0);
 const hpfill=p(new THREE.PlaneGeometry(boss?1.5:1,.07),new THREE.MeshBasicMaterial({color:boss?0xffa23b:0xe05a45,side:THREE.DoubleSide}),0,2.5,.006);
 const max=boss?666:heavy?170:scout?62:100;
 const obj={group:g,type,hp:max,max,armL,armR,legL,legR,hpfill,phase:Math.random()*6,attack:1.2+Math.random()*1.8,hit:0,dodgeTimer:0,strafeTimer:.5+Math.random()*1.4,strafeDirection:Math.random()<.5?-1:1,alive:true};enemies.push(obj);return obj;
}
function disposeGroup(g){g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
function clearEnemies(){for(const e of enemies){scene.remove(e.group);disposeGroup(e.group)}enemies.length=0}
function spawnWave(n){clearEnemies();for(let i=0;i<n;i++){let x,z,tries=0;do{x=(Math.random()-.5)*34;z=-18+Math.random()*34;tries++}while((Math.hypot(x-camera.position.x,z-camera.position.z)<8||Math.abs(x)<3&&z>0||blocked(x,z))&&tries<80);if(blocked(x,z)){x=(Math.random()-.5)*6;z=-15}let t=Math.random();makeEnemy(x,z,t<.2?'scout':t<.42?'heavy':'rifle')}updateHUD()}
function updateHUD(){document.querySelector('#wave').textContent=training? '训练':wave;document.querySelector('#left').textContent=enemies.filter(e=>e.alive).length;document.querySelector('#ammo').textContent=ammo;document.querySelector('#gun').textContent=['M4A1','M870','AK-47','M24狙击'][currentGun];document.querySelector('#hp').textContent=Math.max(0,Math.ceil(health));document.querySelector('#health').style.width=Math.max(0,health)+'%';document.querySelector('#score').textContent=score}
let health=100,score=0,wave=1,ammo=30,training=false,playing=false,secretStep=0,barrelHits=0,radioHits=0,lastShot=0,reloading=false,flash=0,damage=0,aiming=false,move={f:0,s:0},yaw=0,pitch=0,lookId=null,lastX=0,lastY=0,fireLoop=false,walkT=0,clock=new THREE.Clock(),objective='清除区域内敌军',kills=0,crouching=false,playerY=1.72,jumpVelocity=0,ammoStore=[30,6,30,5],reloadTimer=null,hitAngle=0,hitDirTimer=0,perfFrames=0,perfTime=0,perfSkip=3;
let audioContext=null,masterVolume=.8,noiseBuffer=null;
function ensureAudio(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;if(!audioContext){audioContext=new AC();noiseBuffer=audioContext.createBuffer(1,Math.floor(audioContext.sampleRate*.16),audioContext.sampleRate);const data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,2)}if(audioContext.state==='suspended')audioContext.resume();return audioContext}catch(e){return null}}
function playShotSound(power=1){const ctx=ensureAudio();if(!ctx||masterVolume<=0)return;const now=ctx.currentTime,noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();noise.buffer=noiseBuffer;filter.type='lowpass';filter.frequency.setValueAtTime(2400,now);filter.frequency.exponentialRampToValueAtTime(420,now+.11);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.22*masterVolume*power,now+.006);gain.gain.exponentialRampToValueAtTime(.0001,now+.13);noise.connect(filter);filter.connect(gain);gain.connect(ctx.destination);noise.start(now);noise.stop(now+.14);const osc=ctx.createOscillator(),og=ctx.createGain();osc.type='triangle';osc.frequency.setValueAtTime(105,now);osc.frequency.exponentialRampToValueAtTime(42,now+.09);og.gain.setValueAtTime(.0001,now);og.gain.exponentialRampToValueAtTime(.13*masterVolume*power,now+.004);og.gain.exponentialRampToValueAtTime(.0001,now+.11);osc.connect(og);og.connect(ctx.destination);osc.start(now);osc.stop(now+.12)}
function playReloadSound(){const ctx=ensureAudio();if(!ctx||masterVolume<=0)return;const now=ctx.currentTime;[0,.16,.42].forEach((delay,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type='square';o.frequency.value=[620,420,760][i];g.gain.setValueAtTime(.0001,now+delay);g.gain.exponentialRampToValueAtTime(.045*masterVolume,now+delay+.008);g.gain.exponentialRampToValueAtTime(.0001,now+delay+.055);o.connect(g);g.connect(ctx.destination);o.start(now+delay);o.stop(now+delay+.06)})}

const colliders=[];
function addCollider(x,z,w,d,rotation=0){
 const c=Math.cos(rotation),s=Math.sin(rotation),hw=w/2,hd=d/2;
 const extentX=Math.abs(c)*hw+Math.abs(s)*hd,extentZ=Math.abs(s)*hw+Math.abs(c)*hd;
 const box=new THREE.Box3(new THREE.Vector3(x-extentX,0,z-extentZ),new THREE.Vector3(x+extentX,3.5,z+extentZ));
 box.userData={x,z,halfW:hw,halfD:hd,cos:c,sin:s};
 colliders.push(box);return box;
}
for(const [x,z,w,d] of [[-13,-12,15,5],[12,-14,13,6],[-20,5,7,9],[19,7,9,8],[0,-25,24,4]])addCollider(x,z,w,d);
for(const [x,z,r] of [[-8,-2,0],[8,2,.3],[-3,9,-.2],[14,-2,.2],[-15,13,0]])addCollider(x,z,3.8,.9,r);
addCollider(.375,-5.5,45,.72);
addCollider(.375,13,45,.72);
for(const [x,z] of [[-18,-3],[18,-4],[-6,12],[8,11]])addCollider(x,z,2.1,1.45);
for(let i=0;i<10;i++){const x=-17+(i*7.3)%34,z=-19+((i*11)%32);addCollider(x,z,1.25,1.2)}
for(let i=0;i<8;i++){if(i===2)continue;addCollider(-20+i*5.5,4.5,.98,.98)}
addCollider(-11,10,4,2.1,.24);
for(const x of [-17,-12])for(const z of [-20,-17])addCollider(x,z,.28,.28);
const playerRadius=.36;
function blocked(x,z,radius=playerRadius){
 if(Math.abs(x)>24-radius||z>19-radius||z< -29+radius)return true;
 return colliders.some(b=>{
  const q=b.userData,dx=x-q.x,dz=z-q.z;
  const lx=q.cos*dx-q.sin*dz,lz=q.sin*dx+q.cos*dz;
  const cx=Math.max(-q.halfW,Math.min(q.halfW,lx)),cz=Math.max(-q.halfD,Math.min(q.halfD,lz));
  return (lx-cx)*(lx-cx)+(lz-cz)*(lz-cz)<radius*radius;
 });
}
function showMessage(t){const el=document.querySelector('#message');el.textContent=t;el.classList.add('show');clearTimeout(showMessage.timer);showMessage.timer=setTimeout(()=>el.classList.remove('show'),2100)}
function start(mode=false){setAiming(false);training=mode;playing=true;document.querySelector('#pause').classList.add('hidden');document.querySelector('#settings').classList.add('hidden');health=100;score=0;wave=mode?0:1;kills=0;currentGun=0;ammo=30;ammoStore=[30,6,30,5];clearTimeout(reloadTimer);fireLoop=false;move.f=0;move.s=0;damage=0;hitDirTimer=0;perfSkip=3;perfFrames=0;perfTime=0;crouching=false;playerY=1.72;jumpVelocity=0;camera.position.set(0,1.72,7);yaw=0;pitch=0;camera.rotation.set(0,0,0);secretStep=0;barrelHits=0;radioHits=0;reloading=false;makeWeapon();for(const o of questObjects)scene.remove(o);questObjects.length=0;makeQuestProps();if(mode){for(const p of [[-6,-7],[0,-10],[6,-7],[0,1]])makeTarget(p[0],p[1])}else spawnWave(5);document.querySelector('#menu').classList.add('hidden');document.querySelector('#end').classList.add('hidden');updateHUD();showMessage(mode?'训练场已就绪：练习移动、瞄准和射击':'行动开始：清除第一波敌军')}
const questObjects=[];
function makeTarget(x,z){const g=new THREE.Group();g.position.set(x,0,z);g.userData.trainingTarget=true;scene.add(g);limb(g,metal,.12,1.7,.12,0,.85,0);limb(g,mat(0xe3dfcf),.95,1.15,.12,0,1.7,0);for(let r of [.18,.34,.48]){const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.025,6,32),new THREE.MeshBasicMaterial({color:0xb84735}));ring.position.set(0,1.7,.08);g.add(ring)}questObjects.push(g);return g}
function setAiming(value){aiming=!!value;document.body.classList.toggle('aiming',aiming);const aimBtn=document.querySelector('#aim');aimBtn.classList.toggle('active',aiming);aimBtn.textContent=aiming?'收镜':'开镜';camera.fov=aiming?(currentGun===3?18:currentGun===1?54:32):76;camera.updateProjectionMatrix();}
function shoot(){if(!playing||reloading||performance.now()-lastShot<([170,650,240,920][currentGun]))return;if(ammo<=0){showMessage('弹匣已空，换弹！');return}lastShot=performance.now();ammo--;ejectShell();flash=.09;playShotSound([1,.85,.95,1.15][currentGun]);const recoil=[.012,.045,.025,.065][currentGun];pitch=Math.max(-1.25,Math.min(1.25,pitch+(cameraShakeEnabled?(Math.random()-.5)*recoil:0)));weaponRecoil=Math.min(.14,weaponRecoil+recoil*2.4);weaponKickPitch=Math.min(.22,weaponKickPitch+recoil*1.15);weaponKickYaw+=(Math.random()-.5)*recoil*.34;updateHUD();document.querySelector('#muzzle').classList.add('on');setTimeout(()=>document.querySelector('#muzzle').classList.remove('on'),65);
 const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(0,0),camera);ray.far=70;
 const targets=[...enemies.filter(e=>e.alive).map(e=>e.group),...questObjects.filter(o=>o.visible)];const hits=ray.intersectObjects(targets,true);const playerShotRay=new THREE.Ray(camera.position.clone(),ray.ray.direction.clone());const firstTargetDistance=hits.length?hits[0].distance:Infinity;const blockedByCover=colliders.some(b=>{const point=playerShotRay.intersectBox(b,new THREE.Vector3());return point!==null&&point.distanceTo(camera.position)<firstTargetDistance-.05});
 if(hits.length&&!blockedByCover){spawnImpact(hits[0].point);let root=hits[0].object;while(root.parent&&!enemies.some(e=>e.group===root)&&!questObjects.includes(root))root=root.parent;let e=enemies.find(e=>e.group===root);if(e){const localHit=e.group.worldToLocal(hits[0].point.clone());const hitZone=localHit.y>1.78?'head':localHit.y>1.02?'torso':'limb';const baseDmg=[42,85,50,180][currentGun];const multiplier=hitZone==='head'?2.2:hitZone==='limb'?.7:1;const dmg=Math.round(baseDmg*multiplier);e.hp-=dmg;e.hit=.12;e.hitZone=hitZone;e.dodgeTimer=hitZone==='head'?.34:.24;e.hpfill.scale.x=Math.max(0,e.hp/e.max);score+=hitZone==='head'?12:5;if(e.hp>0&&hitZone==='head')showMessage('爆头！ -'+dmg);if(e.hp<=0){e.alive=false;e.dead=true;e.deathTimer=0;e.deathSide=Math.random()<.5?-1:1;kills++;score+=e.type==='renpengcheng'?500:100;showMessage(e.type==='renpengcheng'?'任鹏程已击败！隐藏任务完成！':'目标清除');if(e.type==='renpengcheng'){end(true,'隐藏任务完成：任鹏程已被击败')}else if(!training&&enemies.every(x=>!x.alive)){if(wave===1){secretStep=1;showMessage('第一波结束：战场上有红色燃料桶，试着击中它三次')}nextWave() }else if(training&&enemies.every(x=>!x.alive)){for(const p of [[-6,-7],[0,-10],[6,-7],[0,1]])makeTarget(p[0],p[1]);showMessage('靶子已重置，继续练习')}}}
 else if(questObjects.includes(root)){if(training&&root.userData.trainingTarget){scene.remove(root);questObjects.splice(questObjects.indexOf(root),1);if(!questObjects.some(o=>o.userData.trainingTarget)){for(const p of [[-6,-7],[0,-10],[6,-7],[0,1]])makeTarget(p[0],p[1]);showMessage('靶场已重置，继续练习')}}else if(!training&&secretStep===1&&root.userData.kind==='barrel'){barrelHits++;root.scale.setScalar(1+barrelHits*.06);showMessage('燃料桶命中 '+barrelHits+'/3');if(barrelHits>=3){secretStep=2;const rd=questObjects.find(o=>o.userData.kind==='radio');if(rd)rd.visible=true;showMessage('无线电出现在道路尽头：走近并互动三次')}}}
 }
}
function nextWave(){if(wave>=5){end(true,'你守住了阵地。总击杀 '+kills+'，得分 '+score);return}wave++;setTimeout(()=>{if(!playing)return;spawnWave(4+wave*2);showMessage('第 '+wave+' 波敌军来袭！')},1300)}
function end(win,msg){playing=false;document.querySelector('#endTitle').textContent=win?'任务完成':'任务失败';document.querySelector('#endText').textContent=msg;document.querySelector('#end').classList.remove('hidden')}
function reloadGun(){if(!playing||reloading||ammo===[30,6,30,5][currentGun])return;reloading=true;weaponReloadDuration=[1.3,1.8,1.5,2.1][currentGun];weaponReload=weaponReloadDuration;playReloadSound();showMessage('正在更换弹匣…');reloadTimer=setTimeout(()=>{ammo=[30,6,30,5][currentGun];reloading=false;updateHUD()},weaponReloadDuration*1000)}
function switchGun(){if(!playing)return;if(aiming)setAiming(false);clearTimeout(reloadTimer);reloading=false;weaponReload=0;ammoStore[currentGun]=ammo;currentGun=(currentGun+1)%4;ammo=ammoStore[currentGun];makeWeapon();updateHUD();showMessage(document.querySelector('#gun').textContent)}
function interact(){if(!playing||training)return;const p=new THREE.Vector3(camera.position.x,0,camera.position.z);if(secretStep===2&&p.distanceTo(new THREE.Vector3(0,0,-18))<4){radioHits++;showMessage('无线电交互 '+radioHits+'/3');if(radioHits>=3){secretStep=3;showMessage('返回出生点，输入隐藏暗号 6666')}}else if(secretStep===3&&p.distanceTo(new THREE.Vector3(0,0,7))<3){let code=prompt('输入隐藏暗号');if(code==='6666'){secretStep=4;makeEnemy(0,-13,'renpengcheng');showMessage('隐藏关卡启动：任鹏程出现！')}}}
const fuelRed=mat(0xb3261e,.5,.35);
function makeQuestProps(){
 const barrel=new THREE.Group();barrel.position.set(-9,0,4.5);barrel.userData.kind='barrel';
 const body=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,1.4,24),fuelRed);body.position.y=.7;body.castShadow=true;barrel.add(body);
 for(const y of [.25,1.12]){const ring=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.08,24),metal);ring.position.y=y;barrel.add(ring)}
 const lid=new THREE.Mesh(new THREE.CylinderGeometry(.445,.445,.055,24),gunMetal);lid.position.y=1.405;barrel.add(lid);
 const bung=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.025,16),brass);bung.position.set(.19,1.44,.12);barrel.add(bung);
 scene.add(barrel);questObjects.push(barrel);
 // A detailed field radio: recessed screen, speaker, keypad, controls and rugged carry frame.
 const radio=new THREE.Group();radio.position.set(0,0,-18);radio.userData.kind='radio';
 const unit=new THREE.Mesh(new THREE.BoxGeometry(1.1,.65,.7),metal);unit.position.y=.65;unit.castShadow=true;unit.receiveShadow=true;radio.add(unit);
 const face=new THREE.Mesh(new THREE.BoxGeometry(.98,.54,.035),gunMetal);face.position.set(0,.66,.365);radio.add(face);
 const screenMat=new THREE.MeshStandardMaterial({color:0x8bc2a0,emissive:0x28583d,emissiveIntensity:.65,roughness:.35,metalness:.12});
 const screen=new THREE.Mesh(new THREE.BoxGeometry(.43,.19,.018),screenMat);screen.position.set(-.22,.79,.39);radio.add(screen);
 const screenLine=new THREE.Mesh(new THREE.BoxGeometry(.31,.012,.008),new THREE.MeshBasicMaterial({color:0xc3f0c9}));screenLine.position.set(-.22,.79,.403);radio.add(screenLine);
 // Speaker recess and perforated grille.
 const speaker=new THREE.Mesh(new THREE.CylinderGeometry(.135,.135,.025,24),rubber);speaker.rotation.x=Math.PI/2;speaker.position.set(-.22,.51,.395);radio.add(speaker);
 for(let row=0;row<4;row++)for(let col=0;col<5;col++){const hole=new THREE.Mesh(new THREE.SphereGeometry(.012,6,5),metal);hole.position.set(-.31+col*.045,.45+row*.035,.414);radio.add(hole)}
 // Channel selector and volume controls face the operator.
 for(const [x,y,r] of [[.27,.82,.075],[.27,.62,.06]]){const knob=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.055,16),brass);knob.rotation.x=Math.PI/2;knob.position.set(x,y,.405);radio.add(knob);const cap=new THREE.Mesh(new THREE.CylinderGeometry(r*.58,r*.58,.012,12),gunMetal);cap.rotation.x=Math.PI/2;cap.position.set(x,y,.44);radio.add(cap)}
 for(let row=0;row<3;row++)for(let col=0;col<3;col++){const key=new THREE.Mesh(new THREE.BoxGeometry(.065,.045,.025),polymer);key.position.set(.16+col*.09,.43+row*.065,.405);radio.add(key)}
 // Protective corner bumpers, top carry handle and antenna socket.
 for(const x of [-.49,.49])for(const y of [.39,.91]){const bumper=new THREE.Mesh(new THREE.BoxGeometry(.07,.09,.09),rubber);bumper.position.set(x,y,.35);radio.add(bumper)}
 for(const x of [-.23,.23]){const post=new THREE.Mesh(new THREE.BoxGeometry(.055,.13,.07),gunMetal);post.position.set(x,1.045,0);radio.add(post)}
 const handle=new THREE.Mesh(new THREE.BoxGeometry(.52,.055,.09),rubber);handle.position.set(0,1.12,0);radio.add(handle);
 const socket=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.075,16),brass);socket.position.set(.35,1.015,0);radio.add(socket);
 const antenna=new THREE.Mesh(new THREE.CylinderGeometry(.018,.026,.8,10),rubber);antenna.position.set(.35,1.43,0);antenna.rotation.z=-.18;radio.add(antenna);
 for(let y=1.12;y<1.78;y+=.09){const coil=new THREE.Mesh(new THREE.TorusGeometry(.028,.006,5,12),brass);coil.position.set(.35-(y-1.12)*.18,y,0);radio.add(coil)}
 const cableCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(-.47,.72,-.12),new THREE.Vector3(-.64,.64,-.2),new THREE.Vector3(-.66,.3,-.12),new THREE.Vector3(-.45,.22,.05)]);
 const cable=new THREE.Mesh(new THREE.TubeGeometry(cableCurve,24,.018,6,false),rubber);radio.add(cable);
 radio.visible=false;scene.add(radio);questObjects.push(radio)
}
const hurtEl=document.querySelector('#hurt'),hitDirEl=document.querySelector('#hitdir');
function hurtPlayer(e,amount){if(!playing)return;health-=amount;damage=.55;const ddx=e.group.position.x-camera.position.x,ddz=e.group.position.z-camera.position.z;hitAngle=Math.atan2(ddx*Math.cos(yaw)-ddz*Math.sin(yaw),-ddx*Math.sin(yaw)-ddz*Math.cos(yaw));hitDirTimer=.9;updateHUD();if(health<=0)end(false,'你被敌军击倒。得分 '+score)}
function enemyShot(e){
 const origin=new THREE.Vector3(e.group.position.x,e.group.position.y+1.55,e.group.position.z);
 const target=new THREE.Vector3(camera.position.x,camera.position.y-.12,camera.position.z);
 const geo=new THREE.BufferGeometry().setFromPoints([origin,target]);
 const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:e.type==='renpengcheng'?0xff4b38:0xffc27a,transparent:true,opacity:.85}));
 scene.add(line);setTimeout(()=>{scene.remove(line);geo.dispose();line.material.dispose()},115);
 const dist=origin.distanceTo(target),shotDirection=target.clone().sub(origin).normalize(),shotRay=new THREE.Ray(origin,shotDirection);let coverPoint=null,coverDistance=Infinity;for(const b of colliders){const point=shotRay.intersectBox(b,new THREE.Vector3());if(point){const d=point.distanceTo(origin);if(d<coverDistance&&d<dist){coverDistance=d;coverPoint=point}}}const blockedByCover=coverPoint!==null;const tracerEnd=blockedByCover?coverPoint:target;geo.setFromPoints([origin,tracerEnd]);const chance=blockedByCover?0:Math.max(.18,.62-dist/65);
 if(Math.random()<chance)hurtPlayer(e,e.type==='heavy'?8:e.type==='scout'?4:6);
}
function animate(t){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),time=t*.001;
 weaponRecoil=Math.max(0,weaponRecoil-dt*.72);weaponKickPitch*=Math.exp(-dt*10);weaponKickYaw*=Math.exp(-dt*12);weaponReload=Math.max(0,weaponReload-dt);weaponSway+=(Math.hypot(move.f,move.s)>.05?dt*7:dt*2);const weaponTarget=aiming?weaponAimPosition:weaponHipPosition;weaponRoot.position.x+=(weaponTarget.x+Math.sin(weaponSway)*.006*(aiming?0.25:1)-weaponRoot.position.x)*(1-Math.exp(-dt*13));weaponRoot.position.y+=(weaponTarget.y+Math.abs(Math.cos(weaponSway))*.004*(aiming?0.2:1)-(weaponReload/weaponReloadDuration)*.13-weaponRoot.position.y)*(1-Math.exp(-dt*13));weaponRoot.position.z+=(weaponTarget.z+weaponRecoil-weaponRoot.position.z)*(1-Math.exp(-dt*20));weaponRoot.rotation.x+=(weaponKickPitch*(aiming?.78:1)+Math.sin(weaponSway)*.004*(aiming?.18:1)-weaponRoot.rotation.x)*(1-Math.exp(-dt*(aiming?30:24)));weaponRoot.rotation.y+=(weaponKickYaw*(aiming?.78:1)+Math.sin(weaponSway*.5)*.003*(aiming?.15:1)-weaponRoot.rotation.y)*(1-Math.exp(-dt*(aiming?26:20)));
  // Hands follow the weapon during aim, recoil and reload; add a restrained reload handling gesture.
  const reloadProgress=1-weaponReload/weaponReloadDuration;
  const reloadPulse=weaponReload>0?Math.sin(reloadProgress*Math.PI):0;
  const handReloadY=-(weaponReload/weaponReloadDuration)*.045+reloadPulse*.018;
  weaponHands.position.y+=(.04+handReloadY-weaponHands.position.y)*(1-Math.exp(-dt*14));
  weaponHands.rotation.x+=((weaponReload/weaponReloadDuration)*.12-weaponHands.rotation.x)*(1-Math.exp(-dt*12));
  weaponHands.rotation.z+=((aiming?-.012:0)+reloadPulse*.025-weaponHands.rotation.z)*(1-Math.exp(-dt*(aiming?22:12)));
  // Magazine removal, brief hold, and reinsertion are visible on detachable-magazine weapons.
  if(reloadMagazineGroup){
   const detach=Math.max(0,Math.min(1,(reloadProgress-.24)/.16));
   const reinsert=Math.max(0,Math.min(1,(reloadProgress-.70)/.18));
   const removed=weaponReload>0?detach*(1-reinsert):0;
   const magY=-.30*removed;
   const magZ=.09*removed;
   reloadMagazineGroup.position.y+=(magY-reloadMagazineGroup.position.y)*(1-Math.exp(-dt*18));
   reloadMagazineGroup.position.z+=(magZ-reloadMagazineGroup.position.z)*(1-Math.exp(-dt*18));
   reloadMagazineGroup.rotation.x+=(-.10*removed-reloadMagazineGroup.rotation.x)*(1-Math.exp(-dt*16));
  }
  // The support hand leaves the handguard, reaches the magazine well, pauses, then returns to its grip.
  const reachIn=Math.max(0,Math.min(1,(reloadProgress-.10)/.22));
  const returnOut=Math.max(0,Math.min(1,(.94-reloadProgress)/.22));
  const reach=weaponReload>0?Math.min(reachIn,returnOut):0;
  supportHandGroup.position.x+=(.055*reach-supportHandGroup.position.x)*(1-Math.exp(-dt*16));
  supportHandGroup.position.y+=(-.075*reach-supportHandGroup.position.y)*(1-Math.exp(-dt*16));
  supportHandGroup.position.z+=(.315*reach-supportHandGroup.position.z)*(1-Math.exp(-dt*16));
  supportHandGroup.rotation.z+=(-.22*reach-supportHandGroup.rotation.z)*(1-Math.exp(-dt*16));
  supportHandGroup.rotation.x+=(-.16*reach-supportHandGroup.rotation.x)*(1-Math.exp(-dt*16));
  supportHandGroup.rotation.y+=(-.10*reach-supportHandGroup.rotation.y)*(1-Math.exp(-dt*16));
 if(playing){if(fireLoop)shoot();const inputLen=Math.hypot(move.f,move.s),inputScale=Math.min(1,inputLen),normF=inputLen>1?move.f/inputLen:move.f,normS=inputLen>1?move.s/inputLen:move.s,speed=(crouching?2.7:keysRun?6.5:4.3)*dt*inputScale;let dx=(-Math.sin(yaw)*normF+Math.cos(yaw)*normS)*speed,dz=(-Math.cos(yaw)*normF-Math.sin(yaw)*normS)*speed;if(!blocked(camera.position.x+dx,camera.position.z))camera.position.x+=dx;if(!blocked(camera.position.x,camera.position.z+dz))camera.position.z+=dz;walkT+=dt*inputScale*7;if(jumpVelocity!==0){playerY+=jumpVelocity*dt;jumpVelocity-=14*dt;if(playerY<=1.72){playerY=1.72;jumpVelocity=0}}else{const targetY=crouching?1.08:1.72;playerY+=(targetY-playerY)*(1-Math.exp(-dt*18))}camera.position.y=playerY+Math.sin(walkT)*.022*inputScale*(playerY<1.5?0:1);camera.rotation.set(pitch,yaw,0);
 for(const e of enemies){const g=e.group;if(!e.alive){if(e.dead){e.deathTimer=Math.min(1,e.deathTimer+dt);const k=e.deathTimer;g.rotation.z=e.deathSide*Math.min(1.35,k*2.4);g.rotation.x=-Math.min(.28,k*.5);g.position.y=-.48*(k*k);if(k>=1){scene.remove(g);disposeGroup(g);e.dead=false}}continue}const dx=camera.position.x-g.position.x,dz=camera.position.z-g.position.z,dist=Math.hypot(dx,dz);e.phase+=dt*(dist>2.2?7:2.2);g.rotation.y=Math.atan2(dx,dz);g.position.y=Math.abs(Math.sin(e.phase))*(dist>2.2?.045:.012);if(e.hit>0){e.hit=Math.max(0,e.hit-dt);const hitPower=e.hitZone==='head'?.2:e.hitZone==='limb'?.055:.11;g.rotation.x=-Math.sin(e.hit/.12*Math.PI)*hitPower}else g.rotation.x=0;
 const moving=e.type!=='training'&&dist>2.2;e.walkBlend??=0;e.walkBlend+=((moving?1:0)-e.walkBlend)*(1-Math.exp(-dt*7));
 const gait=Math.sin(e.phase),counterGait=Math.cos(e.phase),aimBlend=1-e.walkBlend*.72;
 const recoilPose=e.attack<.16&&e.attack>0?Math.sin((.16-e.attack)/.16*Math.PI):0;
 const armTargetL=-.72*aimBlend-gait*.18*e.walkBlend-recoilPose*.08,armTargetR=-.84*aimBlend+gait*.12*e.walkBlend-recoilPose*.18;
 e.armL.rotation.x+=(armTargetL-e.armL.rotation.x)*(1-Math.exp(-dt*10));e.armR.rotation.x+=(armTargetR-e.armR.rotation.x)*(1-Math.exp(-dt*10));
 e.armL.rotation.z+=(.035*counterGait*e.walkBlend-e.armL.rotation.z)*(1-Math.exp(-dt*9));e.armR.rotation.z+=(-.025*counterGait*e.walkBlend-e.armR.rotation.z)*(1-Math.exp(-dt*9));
 e.legL.rotation.x=gait*.58*e.walkBlend;e.legR.rotation.x=-gait*.58*e.walkBlend;e.legL.rotation.z=.025*counterGait*e.walkBlend;e.legR.rotation.z=-.025*counterGait*e.walkBlend;
 g.rotation.z+=(Math.sin(e.phase*2)*.018*e.walkBlend-g.rotation.z)*(1-Math.exp(-dt*8));
 if(e.type!=='training'&&dist>2.2){
   const preferred=e.type==='scout'?7:e.type==='heavy'?5:9;
   const baseSpeed=e.type==='heavy'?1.15:e.type==='scout'?2.65:1.65;
   e.strafeTimer-=dt;if(e.strafeTimer<=0){e.strafeDirection*=-1;e.strafeTimer=.65+Math.random()*1.15}
   let mx=0,mz=0;
   if(e.dodgeTimer>0){e.dodgeTimer=Math.max(0,e.dodgeTimer-dt);const side=e.strafeDirection*baseSpeed*1.8*dt;mx=(dz/dist)*side;mz=(-dx/dist)*side}
   else if(dist>preferred){const sp=baseSpeed*dt;mx=dx/dist*sp;mz=dz/dist*sp}
   else if(dist>preferred*.72){const side=e.strafeDirection*baseSpeed*.62*dt;mx=(dz/dist)*side;mz=(-dx/dist)*side}
   if(mx||mz){const tryMove=(ax,az)=>{const px=g.position.x+ax,pz=g.position.z+az;if(!blocked(px,pz)){g.position.x=px;g.position.z=pz;return true}if(ax&&!blocked(px,g.position.z)){g.position.x=px;return true}if(az&&!blocked(g.position.x,pz)){g.position.z=pz;return true}return false};const bx=g.position.x,bz=g.position.z;if(!tryMove(mx,mz)){e.strafeDirection*=-1;tryMove((dz/dist)*e.strafeDirection*baseSpeed*dt,(-dx/dist)*e.strafeDirection*baseSpeed*dt)}const moved=Math.hypot(g.position.x-bx,g.position.z-bz);e.stuckT=moved<Math.hypot(mx,mz)*.35?(e.stuckT||0)+dt:0;if(e.stuckT>.5){tryMove((dz/dist)*e.strafeDirection*baseSpeed*1.4*dt,(-dx/dist)*e.strafeDirection*baseSpeed*1.4*dt);if(e.stuckT>1.8){e.strafeDirection*=-1;e.stuckT=0}}}
   e.attack-=dt;
   if(dist<30&&e.attack<=0){enemyShot(e);e.attack=e.type==='scout'?1.35:e.type==='heavy'?2.4:1.9}
 }else if(e.type!=='training'&&dist<2.4){e.attack-=dt;if(e.attack<=0){hurtPlayer(e,e.type==='heavy'?13:7);e.attack=1.1}}}
 }
 // subtle flames and flickering illumination
 for(const o of flames){o.scale.y=.85+Math.sin(time*8+o.userData.flame)*.25;o.rotation.z=Math.sin(time*4+o.userData.flame)*.08}
 for(let i=impactSparks.length-1;i>=0;i--){const p=impactSparks[i],v=p.userData.velocity;p.userData.life+=dt;v.y-=7.5*dt;p.position.addScaledVector(v,dt);p.scale.multiplyScalar(Math.max(.01,1-dt*5));if(p.userData.life>.22){scene.remove(p);impactSparks.splice(i,1)}}
 for(let i=shellCasings.length-1;i>=0;i--){const c=shellCasings[i],v=c.userData.velocity;c.userData.life+=dt;v.y-=9.8*dt;c.position.addScaledVector(v,dt);c.rotation.x+=c.userData.spin.x*dt;c.rotation.y+=c.userData.spin.y*dt;c.rotation.z+=c.userData.spin.z*dt;if(c.position.y<.055){c.position.y=.055;if(Math.abs(v.y)>.45)v.y=-v.y*.24;else v.y=0;v.x*=.72;v.z*=.72;c.userData.spin.multiplyScalar(.72)}if(c.userData.life>4){scene.remove(c);shellCasings.splice(i,1)}}
 flameLight.intensity=24+Math.sin(time*12)*5;
 damage=Math.max(0,damage-dt*1.4);hitDirTimer=Math.max(0,hitDirTimer-dt);hurtEl.style.opacity=Math.min(.85,damage*1.6);hitDirEl.style.opacity=Math.min(1,hitDirTimer*2);hitDirEl.style.transform='rotate('+hitAngle+'rad)';
 // Adaptive resolution: if the phone cannot hold ~40 fps, lower the render scale step by step.
 if(playing){if(perfSkip>0)perfSkip-=dt;else{perfFrames++;perfTime+=dt;if(perfTime>=2.5){const fps=perfFrames/perfTime;perfFrames=0;perfTime=0;if(fps<38&&qualityDpr>.8){qualityDpr=Math.max(.8,qualityDpr-.2);resizeRenderer()}}}}
 renderer.render(scene,camera);
}
let keysRun=false;
const heldPointers=new Map();function bindHold(id,fn){const el=document.getElementById(id),active=new Set();const release=pid=>{if(!active.has(pid))return;active.delete(pid);if(active.size===0){fn(false);el.classList.remove('pressed')}};el.addEventListener('pointerdown',e=>{if(!playing||active.has(e.pointerId))return;e.preventDefault();active.add(e.pointerId);try{el.setPointerCapture(e.pointerId)}catch(_){}if(active.size===1){fn(true);el.classList.add('pressed')}});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,e=>release(e.pointerId)));heldPointers.set(id,active)}
// Analog 360-degree movement stick with pointer capture and a central dead zone.
const joystick=document.getElementById('joystick'),stickKnob=document.getElementById('stickKnob');let stickPointer=null;
function updateStick(e){const r=joystick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,limit=r.width*.31;let dx=e.clientX-cx,dy=e.clientY-cy,len=Math.hypot(dx,dy);if(len>limit){dx=dx/len*limit;dy=dy/len*limit}const nx=dx/limit,ny=dy/limit,mag=Math.hypot(nx,ny);if(mag<.13){move.f=0;move.s=0;keysRun=false}else{move.s=nx;move.f=-ny;keysRun=mag>.92}stickKnob.style.transform='translate('+dx+'px,'+dy+'px)'}
function resetStick(){stickPointer=null;move.f=0;move.s=0;keysRun=false;stickKnob.style.transform='translate(0,0)'}
joystick.addEventListener('pointerdown',e=>{if(!playing)return;e.preventDefault();stickPointer=e.pointerId;joystick.setPointerCapture(e.pointerId);updateStick(e)});
joystick.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)updateStick(e)});
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>joystick.addEventListener(ev,e=>{if(e.pointerId===stickPointer)resetStick()}));
bindHold('fire',on=>{fireLoop=on;if(on)shoot()});
bindHold('crouch',on=>{if(playerY<=1.74){crouching=on;document.querySelector('#crouch').classList.toggle('active',on)}});
document.querySelector('#jump').addEventListener('pointerdown',e=>{e.preventDefault();if(playing&&Math.abs(playerY-1.72)<.08&&jumpVelocity===0){crouching=false;document.querySelector('#crouch').classList.remove('active');jumpVelocity=5.2}});
function bindTap(id,fn){const el=document.getElementById(id);const down=e=>{if(!playing)return;e.preventDefault();el.classList.add('pressed');try{el.setPointerCapture(e.pointerId)}catch(_){}};const up=()=>el.classList.remove('pressed');el.addEventListener('pointerdown',down);['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,up));el.addEventListener('click',()=>{if(playing)fn()})}
bindTap('reload',reloadGun);bindTap('swap',switchGun);bindTap('aim',()=>setAiming(!aiming));bindTap('interact',interact);
document.querySelector('#start').onclick=()=>{if(!playing)start(false)};
document.querySelector('#trainingStart').onclick=()=>start(true);document.querySelector('#again').onclick=()=>start(false);
let settingsReturn='menu',lookSensitivity=.0045,cameraShakeEnabled=true;
const settingsEl=document.querySelector('#settings'),pauseEl=document.querySelector('#pause'),menuEl=document.querySelector('#menu');
function openSettings(from){settingsReturn=from;settingsEl.classList.remove('hidden');pauseEl.classList.add('hidden');menuEl.classList.add('hidden')}
function closeSettings(){settingsEl.classList.add('hidden');if(settingsReturn==='pause')pauseEl.classList.remove('hidden');else menuEl.classList.remove('hidden')}
document.querySelector('#openSettings').onclick=()=>openSettings('menu');document.querySelector('#pauseSettings').onclick=()=>openSettings('pause');document.querySelector('#closeSettings').onclick=closeSettings;
document.querySelector('#saveSettings').onclick=()=>{lookSensitivity=Number(document.querySelector('#sensitivity').value)/1000;cameraShakeEnabled=document.querySelector('#cameraShake').checked;masterVolume=Number(document.querySelector('#volume').value)/100;const q=document.querySelector('#quality').value;applyQuality(q);try{localStorage.setItem('ironwall.settings',JSON.stringify({sensitivity:document.querySelector('#sensitivity').value,quality:q,volume:document.querySelector('#volume').value,cameraShake:cameraShakeEnabled}))}catch(e){}showMessage('设置已保存');closeSettings()};
try{const saved=JSON.parse(localStorage.getItem('ironwall.settings')||'null');if(saved){document.querySelector('#sensitivity').value=saved.sensitivity||4.5;document.querySelector('#quality').value=saved.quality||'high';document.querySelector('#volume').value=saved.volume||80;document.querySelector('#cameraShake').checked=saved.cameraShake!==false;applyQuality(saved.quality||'high');lookSensitivity=Number(document.querySelector('#sensitivity').value)/1000;cameraShakeEnabled=saved.cameraShake!==false;masterVolume=Number(saved.volume??80)/100}else{const q0=isMobile?'balanced':'high';document.querySelector('#quality').value=q0;applyQuality(q0)}}catch(e){}
function pauseGame(){if(!playing)return;playing=false;move.f=0;move.s=0;fireLoop=false;for(const set of heldPointers.values())set.clear();document.querySelectorAll('.btn.pressed').forEach(b=>b.classList.remove('pressed'));keysRun=false;crouching=false;jumpVelocity=0;playerY=1.72;resetStick();pauseEl.classList.remove('hidden')}
document.querySelector('#pauseBtn').onclick=pauseGame;document.querySelector('#resume').onclick=()=>{pauseEl.classList.add('hidden');playing=true;clock.getDelta()};
document.querySelector('#quitMenu').onclick=()=>{if(confirm('确定退出当前行动并返回主页面吗？')){playing=false;clearEnemies();pauseEl.classList.add('hidden');settingsEl.classList.add('hidden');document.querySelector('#end').classList.add('hidden');menuEl.classList.remove('hidden');camera.position.set(0,1.72,7);yaw=0;pitch=0;camera.rotation.set(0,0,0);updateHUD()}};
document.querySelector('#endMenu').onclick=()=>{document.querySelector('#end').classList.add('hidden');menuEl.classList.remove('hidden');clearEnemies();playing=false};
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||e.clientX>innerWidth*.36){lookId=e.pointerId;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)}});
canvas.addEventListener('pointermove',e=>{if(lookId===e.pointerId&&playing){let dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;const aimScale=aiming?.58:1;yaw-=dx*lookSensitivity*aimScale;pitch=Math.max(-1.15,Math.min(1.15,pitch-dy*lookSensitivity*.78*aimScale))}});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(lookId===e.pointerId)lookId=null});
document.addEventListener('keydown',e=>{if(e.code==='KeyW'||e.code==='ArrowUp')move.f=1;if(e.code==='KeyS'||e.code==='ArrowDown')move.f=-1;if(e.code==='KeyA'||e.code==='ArrowLeft')move.s=-1;if(e.code==='KeyD'||e.code==='ArrowRight')move.s=1;if(e.code==='ShiftLeft')keysRun=true;if(e.code==='KeyR')reloadGun();if(e.code==='KeyQ')switchGun();if(e.code==='Space')shoot()});
document.addEventListener('keyup',e=>{if(['KeyW','ArrowUp','KeyS','ArrowDown'].includes(e.code))move.f=0;if(['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))move.s=0;if(e.code==='ShiftLeft')keysRun=false});
let resizeTimer;const handleViewportResize=()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(resizeRenderer,80)};window.addEventListener('resize',handleViewportResize,{passive:true});window.addEventListener('orientationchange',()=>setTimeout(resizeRenderer,250),{passive:true});window.visualViewport?.addEventListener('resize',handleViewportResize,{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()});
makeQuestProps();animate();
