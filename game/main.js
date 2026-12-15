import * as THREE from 'three';

const canvas=document.querySelector('#view');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
function getViewport(){const vv=window.visualViewport;return {w:Math.max(1,Math.round(vv?.width||window.innerWidth)),h:Math.max(1,Math.round(vv?.height||window.innerHeight))};}
function resizeRenderer(){const {w,h}=getViewport();renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.18;

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x81909a);
scene.fog=new THREE.FogExp2(0x87949a,.018);
const camera=new THREE.PerspectiveCamera(76,getViewport().w/getViewport().h,.08,140);
camera.position.set(0,1.72,7);
camera.rotation.order='YXZ';
scene.add(camera);
resizeRenderer();

const hemi=new THREE.HemisphereLight(0xc5d8e2,0x30352e,1.35);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffdfb2,3.1);sun.position.set(-13,24,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-28;sun.shadow.camera.right=28;sun.shadow.camera.top=28;sun.shadow.camera.bottom=-28;sun.shadow.bias=-.00035;scene.add(sun);
const fill=new THREE.DirectionalLight(0x8db9d8,1.1);fill.position.set(14,9,-18);scene.add(fill);

const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const concrete=mat(0x68716e),darkConcrete=mat(0x3e4948),floorMat=mat(0x555b56),sandbag=mat(0x77745e),metal=mat(0x313c40,.38,.8),rust=mat(0x874b36,.7,.3),glass= new THREE.MeshStandardMaterial({color:0x9db9c0,metalness:.65,roughness:.18}),wood=mat(0x59483a);
function makeConcreteMap(){
 const c=document.createElement('canvas');c.width=256;c.height=256;const ctx=c.getContext('2d');
 ctx.fillStyle='#858985';ctx.fillRect(0,0,256,256);
 for(let i=0;i<5200;i++){const v=90+Math.random()*100;ctx.fillStyle='rgba('+v+','+v+','+v+','+(Math.random()*.12)+')';ctx.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*2,1+Math.random()*2)}
 const tex=new THREE.CanvasTexture(c);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(3,3);tex.colorSpace=THREE.SRGBColorSpace;return tex;
}
concrete.map=makeConcreteMap();concrete.needsUpdate=true;
darkConcrete.map=concrete.map;darkConcrete.needsUpdate=true;
floorMat.map=concrete.map;floorMat.needsUpdate=true;
const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100),floorMat);ground.rotation.x=-Math.PI/2;ground.position.y=0;ground.receiveShadow=true;scene.add(ground);
const grid=new THREE.GridHelper(100,80,0x77817a,0x68716b);grid.position.y=.012;grid.material.transparent=true;grid.material.opacity=.13;scene.add(grid);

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
}
building(-13,-12,15,10,5);building(12,-14,13,13,6);building(-20,5,7,7,9);building(19,7,9,8,8);building(0,-25,24,15,4);
for(let i=0;i<12;i++){const x=-22+i*4.1;box(x,.55,-5.5,2.7,1.1,.8,sandbag);box(x,.55,13,2.7,1.1,.8,sandbag)}
// Concrete barricades, roadblocks, crates and barrels.
for(const [x,z,r] of [[-8,-2,0],[8,2,.3],[-3,9,-.2],[14,-2,.2],[-15,13,0]]){const b=box(x,.72,z,3.8,1.44,.9,darkConcrete);b.rotation.y=r;for(let k=-1;k<=1;k++)box(x+k*1.1,1.48,z, .16,.12,1,metal)}
for(let i=0;i<10;i++){let x=-17+(i*7.3)%34,z=-19+((i*11)%32);box(x,.65,z,1.25,1.3,1.2,wood);box(x,.66,z,.1,1.32,1.24,metal)}
for(let i=0;i<8;i++){let x=-20+i*5.5;const barrel=cylinder(x,.7,4.5,.48,.48,1.4,rust,20);barrel.userData.kind='barrel';barrel.userData.hp=3;barrel.userData.quest=true;for(let y of [.25,1.12]){let hoop=cylinder(x,y,4.5,.5,.5,.09,metal,20)}}
for(let i=0;i<7;i++){let x=-18+i*5.8;box(x,2.2,-8,.1,4.4,.1,metal);let lamp= new THREE.SpotLight(0xc9e4f1,38,34,Math.PI/7,.5,1.4);lamp.position.set(x,4.2,-8);lamp.target.position.set(x+3,0,3);scene.add(lamp,lamp.target);}
// Burning wreck and animated flame light.
const wreck=box(-11,.7,10,4,1.1,2.1,metal);wreck.rotation.y=.24;
const flameLight=new THREE.PointLight(0xff6b2e,28,13,2);flameLight.position.set(-11,2,10);scene.add(flameLight);
for(let i=0;i<5;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(.32+i*.06,1.3+i*.25,7),new THREE.MeshBasicMaterial({color:i%2?0xff762c:0xffc05a,transparent:true,opacity:.72}));f.position.set(-12+i*.48,1.5,10);f.userData.flame=i;scene.add(f)}
// Wire coils and poles around the perimeter.
for(let i=0;i<18;i++){const x=-22+i*2.6;const wire=new THREE.Mesh(new THREE.TorusGeometry(.42,.035,5,16),metal);wire.position.set(x,.55,17.5);wire.rotation.y=Math.PI/2;scene.add(wire)}
// A ruined watchtower.
for(const x of [-17,-12])for(const z of [-20,-17])box(x,4,z,.22,8,.22,metal);
box(-14.5,8,-18.5,5.5,.3,4.2,wood);box(-14.5,9,-18.5,5.5,1.7,.25,darkConcrete);
const towerLamp=new THREE.SpotLight(0xe8f2db,65,55,.28,.65,1.2);towerLamp.position.set(-14.5,9.7,-18.5);towerLamp.target.position.set(1,0,0);scene.add(towerLamp,towerLamp.target);

// Weapon is a detailed first-person 3D assembly attached to the camera.
const weaponRoot=new THREE.Group();camera.add(weaponRoot);weaponRoot.position.set(.34,-.32,-.62);
const weaponHipPosition=new THREE.Vector3(.34,-.32,-.62),weaponAimPosition=new THREE.Vector3(.06,-.245,-.49);
const gunMetal=mat(0x20292e,.3,.82),polymer=mat(0x252d2c,.68,.05),rubber=mat(0x111718,.95),brass=mat(0xa77c42,.34,.72);
let currentGun=0,weaponMeshes=[];
function clearWeapon(){for(const m of weaponMeshes){weaponRoot.remove(m);m.geometry?.dispose()}weaponMeshes=[]}
function gunPart(geo,material,x,y,z,rx=0,ry=0,rz=0){let m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;weaponRoot.add(m);weaponMeshes.push(m);return m}
function makeWeapon(){
 clearWeapon();const rifle=currentGun!==1, sniper=currentGun===3,shotgun=currentGun===1;
 gunPart(new THREE.BoxGeometry(.18,.16,.65),gunMetal,0,0,0);
 gunPart(new THREE.BoxGeometry(.2,.08,.4),polymer,0,-.13,.05);
 gunPart(new THREE.BoxGeometry(.12,.24,.16),rubber,0,-.18,.2,.25);
 gunPart(new THREE.BoxGeometry(.08,.25,.12),polymer,0,-.18,-.1,-.25);
 gunPart(new THREE.CylinderGeometry(.035,.035,shotgun?.95:sniper?1.35:.9,16),gunMetal,0,.025,-.62,Math.PI/2);
 gunPart(new THREE.CylinderGeometry(.052,.052,.08,16),rubber,0,.025,-(sniper?1.31:shotgun?.91:.86),Math.PI/2);
 gunPart(new THREE.BoxGeometry(.035,.055,.5),metal,0,.115,-.22);
 gunPart(new THREE.BoxGeometry(.06,.13,.08),gunMetal,0,.18,-.18);
 if(sniper){gunPart(new THREE.CylinderGeometry(.07,.07,.42,16),rubber,0,.19,-.18,Math.PI/2);gunPart(new THREE.CylinderGeometry(.09,.09,.05,16),gunMetal,0,.19,-.18)}
 else{gunPart(new THREE.BoxGeometry(.09,.28,.14),polymer,0,-.24,-.05);gunPart(new THREE.BoxGeometry(.11,.1,.22),rubber,0,-.26,.2)}
 for(let i=0;i<4;i++)gunPart(new THREE.BoxGeometry(.012,.012,.32),i%2?gunMetal:brass,(i-1.5)*.035,.085,-.35);
 // visible iron sights and front post
 gunPart(new THREE.BoxGeometry(.045,.07,.06),gunMetal,0,.17,-.45);
 gunPart(new THREE.BoxGeometry(.025,.1,.035),gunMetal,0,.17,-.88);
}
makeWeapon();

// Enemy models are actual articulated mesh groups.
const enemies=[];
const enemyMats={skin:mat(0x9b7865),helmet:mat(0x27383a),vest:mat(0x46554b),pants:mat(0x303a38),heavy:mat(0x75694f),scout:mat(0x344c63),boss:mat(0x702e32)};
const npcWhite=mat(0xd9dedb,.72,.08),npcShade=mat(0x879397),npcAccent=mat(0xb8c2c2,.58,.2);
function makeWhiteboxNPC(x,z,role){
 const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
 const p=(geo,ma,x,y,z)=>{const m=new THREE.Mesh(geo,ma);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
 p(new THREE.CapsuleGeometry(.29,.55,5,10),npcWhite,0,1.28,0);p(new THREE.BoxGeometry(.48,.2,.25),npcShade,0,.86,0);p(new THREE.SphereGeometry(.17,16,12),npcWhite,0,1.91,0);p(new THREE.CylinderGeometry(.075,.085,.12,10),npcShade,0,1.77,0);
 for(const side of [-1,1]){const leg=p(new THREE.CapsuleGeometry(.095,.56,4,8),npcShade,side*.16,.43,0);leg.rotation.z=side*.025;p(new THREE.BoxGeometry(.19,.12,.34),npcWhite,side*.16,.1,-.055);const arm=p(new THREE.CapsuleGeometry(.075,.48,4,8),npcWhite,side*.39,1.28,0);arm.rotation.z=side*.12;p(new THREE.SphereGeometry(.085,10,8),npcShade,side*.43,.98,-.01)}
 if(role==='commander'){p(new THREE.BoxGeometry(.5,.22,.3),npcAccent,0,1.53,.02);p(new THREE.CylinderGeometry(.19,.2,.12,12),npcShade,0,2.08,0)}
 if(role==='medic'){p(new THREE.BoxGeometry(.42,.5,.2),npcAccent,0,1.27,.22);p(new THREE.BoxGeometry(.09,.32,.04),npcWhite,0,1.27,.335)}
 if(role==='engineer'){p(new THREE.BoxGeometry(.4,.48,.22),npcShade,0,1.26,.23);p(new THREE.CylinderGeometry(.22,.22,.13,12),npcWhite,0,2.05,0)}
 if(role==='guard'){p(new THREE.BoxGeometry(.43,.48,.22),npcAccent,0,1.27,-.2);p(new THREE.CylinderGeometry(.21,.21,.1,12),npcShade,0,2.04,0)}
 g.userData.npcRole=role;return g;
}
const baseNPCs=[makeWhiteboxNPC(-10,-10,'commander'),makeWhiteboxNPC(14,-10,'medic'),makeWhiteboxNPC(-18,8,'engineer'),makeWhiteboxNPC(17,10,'guard')];
function limb(parent,material,w,h,d,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
function makeEnemy(x,z,type='rifle'){
 const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const isBoss=type==='renpengcheng',isHeavy=type==='heavy',isScout=type==='scout',bodyMat=isBoss?enemyMats.boss:isHeavy?enemyMats.heavy:isScout?enemyMats.scout:enemyMats.vest;
 const torso=limb(g,bodyMat,isHeavy?.78:.58,isHeavy?1.05:.9,.34,0,1.22,0);
 limb(g,enemyMats.skin,.3,.34,.3,0,1.88,0);limb(g,enemyMats.helmet,.42,.18,.42,0,2.08,0);
 limb(g,gunMetal,.45,.06,.45,0,1.97,0);
 const armL=limb(g,bodyMat,.19,.72,.2,-.42,1.28,0),armR=limb(g,bodyMat,.19,.72,.2,.42,1.28,0);
 const legL=limb(g,enemyMats.pants,.23,.76,.26,-.18,.42,0),legR=limb(g,enemyMats.pants,.23,.76,.26,.18,.42,0);
 // Boots, knee pads, shoulder armor, webbing and a field pack improve silhouette.
 for(const sx of [-1,1]){
   limb(g,rubber,.27,.20,.38,sx*.18,.10,-.035);
   limb(g,metal,.27,.22,.12,sx*.18,.55,-.16);
   limb(g,bodyMat,.29,.22,.32,sx*.39,1.63,0);
   limb(g,metal,.18,.20,.16,sx*.42,1.31,-.17);
 }
 limb(g,wood,.42,.62,.20,0,1.28,.27);
 for(let p=0;p<3;p++)limb(g,metal,.13,.18,.12,(p-1)*.17,1.25,-.205);
 limb(g,gunMetal,.13,.13,.58,.18,1.35,-.28).rotation.x=-.12;
 limb(g,gunMetal,.09,.09,.68,.18,1.35,-.75);
 if(isHeavy){limb(g,metal,.9,.22,.48,0,1.52,0);limb(g,enemyMats.heavy,.3,.32,.35,0,2.17,0)}
 if(isBoss){limb(g,mat(0xe3a15e),.65,.12,.45,0,1.65,0);limb(g,mat(0xc33d32),.48,.08,.45,0,2.23,0)}
 const hpbg=new THREE.Mesh(new THREE.PlaneGeometry(isBoss?1.5:1,.09),new THREE.MeshBasicMaterial({color:0x160c0b,side:THREE.DoubleSide}));hpbg.position.set(0,2.5,0);g.add(hpbg);
 const hpfill=new THREE.Mesh(new THREE.PlaneGeometry(isBoss?1.5:1,.07),new THREE.MeshBasicMaterial({color:isBoss?0xffa23b:0xe05a45,side:THREE.DoubleSide}));hpfill.position.set(0,2.5,.006);g.add(hpfill);
 const e={group:g,type,hp:isBoss?666:isHeavy?170:isScout?62:100,max:isBoss?666:isHeavy?170:isScout?62:100,armL,armR,legL,legR,hpfill,phase:Math.random()*6,attack:1.2+Math.random()*1.8,hit:0,alive:true};enemies.push(e);return e;
}
function clearEnemies(){for(const e of enemies)scene.remove(e.group);enemies.length=0}
function spawnWave(n){clearEnemies();for(let i=0;i<n;i++){let x,z,tries=0;do{x=(Math.random()-.5)*34;z=-18+Math.random()*34;tries++}while((Math.hypot(x-camera.position.x,z-camera.position.z)<8||Math.abs(x)<3&&z>0)&&tries<80);let t=Math.random();makeEnemy(x,z,t<.2?'scout':t<.42?'heavy':'rifle')}updateHUD()}
function updateHUD(){document.querySelector('#wave').textContent=training? '训练':wave;document.querySelector('#left').textContent=enemies.filter(e=>e.alive).length;document.querySelector('#ammo').textContent=ammo;document.querySelector('#gun').textContent=['M4A1','M870','AK-47','M24狙击'][currentGun];document.querySelector('#hp').textContent=Math.max(0,Math.ceil(health));document.querySelector('#health').style.width=Math.max(0,health)+'%';document.querySelector('#score').textContent=score}
let health=100,score=0,wave=1,ammo=30,training=false,playing=false,secretStep=0,barrelHits=0,radioHits=0,lastShot=0,reloading=false,flash=0,damage=0,aiming=false,move={f:0,s:0},yaw=0,pitch=0,lookId=null,lastX=0,lastY=0,fireLoop=false,walkT=0,clock=new THREE.Clock(),objective='清除区域内敌军',kills=0;
const colliders=[];
function addCollider(x,z,w,d){colliders.push(new THREE.Box3(new THREE.Vector3(x-w/2,0,z-d/2),new THREE.Vector3(x+w/2,3.5,z+d/2)))}
for(const [x,z,w,d] of [[-13,-12,15,5],[12,-14,13,6],[-20,5,7,9],[19,7,9,8],[0,-25,24,4],[-8,-2,3.8,.9],[8,2,3.8,.9],[-3,9,3.8,.9],[14,-2,3.8,.9],[-15,13,3.8,.9]])addCollider(x,z,w,d);
const playerRadius=.36;
function blocked(x,z){if(Math.abs(x)>24||z>19||z< -29)return true;const p=new THREE.Vector3(x,1,z);return colliders.some(b=>p.x>b.min.x-playerRadius&&p.x<b.max.x+playerRadius&&p.z>b.min.z-playerRadius&&p.z<b.max.z+playerRadius)}
function showMessage(t){const el=document.querySelector('#message');el.textContent=t;el.classList.add('show');clearTimeout(showMessage.timer);showMessage.timer=setTimeout(()=>el.classList.remove('show'),2100)}
function start(mode=false){setAiming(false);training=mode;playing=true;document.querySelector('#pause').classList.add('hidden');document.querySelector('#settings').classList.add('hidden');health=100;score=0;wave=mode?0:1;kills=0;currentGun=0;ammo=30;camera.position.set(0,1.72,7);yaw=0;pitch=0;camera.rotation.set(0,0,0);secretStep=0;barrelHits=0;radioHits=0;reloading=false;makeWeapon();for(const o of questObjects)scene.remove(o);questObjects.length=0;makeQuestProps();if(mode){for(const p of [[-6,-7],[0,-10],[6,-7],[0,1]])makeTarget(p[0],p[1])}else spawnWave(5);document.querySelector('#menu').classList.add('hidden');document.querySelector('#end').classList.add('hidden');updateHUD();showMessage(mode?'训练场已就绪：练习移动、瞄准和射击':'行动开始：清除第一波敌军')}
const questObjects=[];
function makeTarget(x,z){const g=new THREE.Group();g.position.set(x,0,z);g.userData.trainingTarget=true;scene.add(g);limb(g,metal,.12,1.7,.12,0,.85,0);limb(g,mat(0xe3dfcf),.95,1.15,.12,0,1.7,0);for(let r of [.18,.34,.48]){const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.025,6,32),new THREE.MeshBasicMaterial({color:0xb84735}));ring.position.set(0,1.7,.08);g.add(ring)}questObjects.push(g);return g}
function setAiming(value){aiming=!!value;document.body.classList.toggle('aiming',aiming);document.querySelector('#aim').classList.toggle('active',aiming);camera.fov=aiming?(currentGun===3?28:48):76;camera.updateProjectionMatrix();}
function shoot(){if(!playing||reloading||performance.now()-lastShot<([170,650,240,920][currentGun]))return;if(ammo<=0){showMessage('弹匣已空，换弹！');return}lastShot=performance.now();ammo--;flash=.09;const recoil=[.012,.045,.025,.065][currentGun];pitch=Math.max(-1.25,Math.min(1.25,pitch+(cameraShakeEnabled?(Math.random()-.5)*recoil:0)));weaponRoot.position.z=-.62+recoil*2;setTimeout(()=>weaponRoot.position.z=-.62,75);updateHUD();document.querySelector('#muzzle').classList.add('on');setTimeout(()=>document.querySelector('#muzzle').classList.remove('on'),65);
 const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(0,0),camera);ray.far=70;
 const targets=[...enemies.filter(e=>e.alive).map(e=>e.group),...questObjects];const hits=ray.intersectObjects(targets,true);
 if(hits.length){let root=hits[0].object;while(root.parent&&!enemies.some(e=>e.group===root)&&!questObjects.includes(root))root=root.parent;let e=enemies.find(e=>e.group===root);if(e){const dmg=[42,85,50,180][currentGun];e.hp-=dmg;e.hit=.12;e.hpfill.scale.x=Math.max(0,e.hp/e.max);score+=5;if(e.hp<=0){e.alive=false;scene.remove(e.group);kills++;score+=e.type==='renpengcheng'?500:100;showMessage(e.type==='renpengcheng'?'任鹏程已击败！隐藏任务完成！':'目标清除');if(e.type==='renpengcheng'){end(true,'隐藏任务完成：任鹏程已被击败')}else if(!training&&enemies.every(x=>!x.alive)){if(wave===1){secretStep=1;showMessage('第一波结束：战场上有红色燃料桶，试着击中它三次')}nextWave() }else if(training&&enemies.every(x=>!x.alive)){for(const p of [[-6,-7],[0,-10],[6,-7],[0,1]])makeTarget(p[0],p[1]);showMessage('靶子已重置，继续练习')}}}
 else if(questObjects.includes(root)){if(training&&root.userData.trainingTarget){scene.remove(root);questObjects.splice(questObjects.indexOf(root),1);if(!questObjects.some(o=>o.userData.trainingTarget)){for(const p of [[-6,-7],[0,-10],[6,-7],[0,1]])makeTarget(p[0],p[1]);showMessage('靶场已重置，继续练习')}}else if(!training&&secretStep===1&&root.userData.kind==='barrel'){barrelHits++;root.scale.setScalar(1+barrelHits*.06);showMessage('燃料桶命中 '+barrelHits+'/3');if(barrelHits>=3){secretStep=2;showMessage('无线电信号出现：找到无线电并互动三次')}}}
 }
}
function nextWave(){if(wave>=5){end(true,'你守住了阵地。总击杀 '+kills+'，得分 '+score);return}wave++;setTimeout(()=>{if(!playing)return;spawnWave(4+wave*2);showMessage('第 '+wave+' 波敌军来袭！')},1300)}
function end(win,msg){playing=false;document.querySelector('#endTitle').textContent=win?'任务完成':'任务失败';document.querySelector('#endText').textContent=msg;document.querySelector('#end').classList.remove('hidden')}
function reloadGun(){if(reloading||ammo===[30,6,30,5][currentGun])return;reloading=true;showMessage('正在更换弹匣…');setTimeout(()=>{ammo=[30,6,30,5][currentGun];reloading=false;updateHUD()},[1300,1800,1500,2100][currentGun])}
function switchGun(){currentGun=(currentGun+1)%4;ammo=[30,6,30,5][currentGun];makeWeapon();updateHUD();showMessage(document.querySelector('#gun').textContent)}
function interact(){if(!playing||training)return;const p=new THREE.Vector3(camera.position.x,0,camera.position.z);if(secretStep===2&&p.distanceTo(new THREE.Vector3(0,0,-18))<4){radioHits++;showMessage('无线电交互 '+radioHits+'/3');if(radioHits>=3){secretStep=3;showMessage('返回出生点，输入隐藏暗号 6666')}}else if(secretStep===3&&p.distanceTo(new THREE.Vector3(0,0,7))<3){let code=prompt('输入隐藏暗号');if(code==='6666'){secretStep=4;makeEnemy(0,-13,'renpengcheng');showMessage('隐藏关卡启动：任鹏程出现！')}}}
function makeQuestProps(){const barrel=new THREE.Group();barrel.position.set(-9,0,4.5);barrel.userData.kind='barrel';const body=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,1.4,24),rust);body.position.y=.7;body.castShadow=true;barrel.add(body);for(const y of [.25,1.12]){const ring=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.08,24),metal);ring.position.y=y;barrel.add(ring)}scene.add(barrel);questObjects.push(barrel);const radio=new THREE.Group();radio.position.set(0,0,-18);radio.userData.kind='radio';const unit=new THREE.Mesh(new THREE.BoxGeometry(1.1,.65,.7),metal);unit.position.y=.65;unit.castShadow=true;radio.add(unit);const antenna=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.8,8),brass);antenna.position.set(.35,1.35,0);antenna.rotation.z=-.18;radio.add(antenna);scene.add(radio);questObjects.push(radio)}
function enemyShot(e){
 const origin=new THREE.Vector3(e.group.position.x,e.group.position.y+1.55,e.group.position.z);
 const target=new THREE.Vector3(camera.position.x,camera.position.y-.12,camera.position.z);
 const geo=new THREE.BufferGeometry().setFromPoints([origin,target]);
 const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:e.type==='renpengcheng'?0xff4b38:0xffc27a,transparent:true,opacity:.85}));
 scene.add(line);setTimeout(()=>{scene.remove(line);geo.dispose();line.material.dispose()},115);
 const dist=origin.distanceTo(target),chance=Math.max(.18,.62-dist/65);
 if(Math.random()<chance){health-=e.type==='heavy'?8:e.type==='scout'?4:6;damage=.22;updateHUD();if(health<=0)end(false,'你被敌军火力击倒。得分 '+score)}
}
function animate(t){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),time=t*.001;
 weaponRoot.position.lerp(aiming?weaponAimPosition:weaponHipPosition,1-Math.exp(-dt*13));
 if(playing){if(fireLoop)shoot();const speed=(keysRun?6.5:4.3)*dt,fx=Math.sin(yaw),fz=-Math.cos(yaw);let dx=(-Math.sin(yaw)*move.f+Math.cos(yaw)*move.s)*speed,dz=(-Math.cos(yaw)*move.f+Math.sin(yaw)*move.s)*speed;if(!blocked(camera.position.x+dx,camera.position.z))camera.position.x+=dx;if(!blocked(camera.position.x,camera.position.z+dz))camera.position.z+=dz;walkT+=dt*(Math.abs(move.f)+Math.abs(move.s))*7;camera.position.y=1.72+Math.sin(walkT)*.025*(Math.abs(move.f)+Math.abs(move.s));camera.rotation.set(pitch,yaw,0);
 for(const e of enemies){if(!e.alive)continue;const g=e.group,dx=camera.position.x-g.position.x,dz=camera.position.z-g.position.z,dist=Math.hypot(dx,dz);e.phase+=dt*5;g.rotation.y=Math.atan2(dx,dz);
 if(e.type!=='training'&&dist>2.2){
   const preferred=e.type==='scout'?7:e.type==='heavy'?5:9;
   if(dist>preferred){let sp=(e.type==='heavy'?1.15:e.type==='scout'?2.65:1.65)*dt;let nx=g.position.x+dx/dist*sp,nz=g.position.z+dz/dist*sp;if(!blocked(nx,nz)){g.position.x=nx;g.position.z=nz}}
   e.attack-=dt;
   if(dist<30&&e.attack<=0){enemyShot(e);e.attack=e.type==='scout'?1.35:e.type==='heavy'?2.4:1.9}
   e.legL.rotation.x=Math.sin(e.phase)*.38;e.legR.rotation.x=-Math.sin(e.phase)*.38;e.armL.rotation.x=-Math.sin(e.phase)*.18;e.armR.rotation.x=Math.sin(e.phase)*.18;
 }else if(e.type!=='training'&&dist<2.4){e.attack-=dt;if(e.attack<=0){health-=e.type==='heavy'?13:7;damage=.28;e.attack=1.1;updateHUD();if(health<=0)end(false,'你被敌军击倒。得分 '+score)}}}
 }
 // subtle flames and flickering illumination
 scene.traverse(o=>{if(o.userData.flame!==undefined){o.scale.y=.85+Math.sin(time*8+o.userData.flame)*.25;o.rotation.z=Math.sin(time*4+o.userData.flame)*.08}});
 flameLight.intensity=24+Math.sin(time*12)*5;
 renderer.render(scene,camera);
}
let keysRun=false;
const held={};function bindHold(id,fn){const el=document.getElementById(id);el.addEventListener('pointerdown',e=>{e.preventDefault();fn(true);el.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,e=>{fn(false)}))}
for(const [id,axis,val] of [['up','f',1],['down','f',-1],['moveLeft','s',-1],['right','s',1]])bindHold(id,on=>{move[axis]=on?val:0});
bindHold('run',on=>keysRun=on);bindHold('fire',on=>{fireLoop=on;if(on)shoot()});
document.querySelector('#reload').onclick=reloadGun;document.querySelector('#swap').onclick=switchGun;document.querySelector('#aim').onclick=()=>setAiming(!aiming);
document.querySelector('#interact').onclick=interact;
document.querySelector('#start').onclick=()=>{if(!playing)start(false)};
document.querySelector('#trainingStart').onclick=()=>start(true);document.querySelector('#again').onclick=()=>start(false);
let settingsReturn='menu',lookSensitivity=.0045,cameraShakeEnabled=true;
const settingsEl=document.querySelector('#settings'),pauseEl=document.querySelector('#pause'),menuEl=document.querySelector('#menu');
function openSettings(from){settingsReturn=from;settingsEl.classList.remove('hidden');pauseEl.classList.add('hidden');menuEl.classList.add('hidden')}
function closeSettings(){settingsEl.classList.add('hidden');if(settingsReturn==='pause')pauseEl.classList.remove('hidden');else menuEl.classList.remove('hidden')}
document.querySelector('#openSettings').onclick=()=>openSettings('menu');document.querySelector('#pauseSettings').onclick=()=>openSettings('pause');document.querySelector('#closeSettings').onclick=closeSettings;
document.querySelector('#saveSettings').onclick=()=>{lookSensitivity=Number(document.querySelector('#sensitivity').value)/1000;cameraShakeEnabled=document.querySelector('#cameraShake').checked;const q=document.querySelector('#quality').value,dpr=q==='ultra'?2:q==='high'?1.6:q==='balanced'?1.25:1;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,dpr));resizeRenderer();try{localStorage.setItem('ironwall.settings',JSON.stringify({sensitivity:document.querySelector('#sensitivity').value,quality:q,volume:document.querySelector('#volume').value,cameraShake:cameraShakeEnabled}))}catch(e){}showMessage('设置已保存');closeSettings()};
try{const saved=JSON.parse(localStorage.getItem('ironwall.settings')||'null');if(saved){document.querySelector('#sensitivity').value=saved.sensitivity||4.5;document.querySelector('#quality').value=saved.quality||'high';document.querySelector('#volume').value=saved.volume||80;document.querySelector('#cameraShake').checked=saved.cameraShake!==false;lookSensitivity=Number(document.querySelector('#sensitivity').value)/1000;cameraShakeEnabled=saved.cameraShake!==false}}catch(e){}
function pauseGame(){if(!playing)return;playing=false;move.f=0;move.s=0;fireLoop=false;keysRun=false;pauseEl.classList.remove('hidden')}
document.querySelector('#pauseBtn').onclick=pauseGame;document.querySelector('#resume').onclick=()=>{pauseEl.classList.add('hidden');playing=true;clock.getDelta()};
document.querySelector('#quitMenu').onclick=()=>{if(confirm('确定退出当前行动并返回主页面吗？')){playing=false;clearEnemies();pauseEl.classList.add('hidden');settingsEl.classList.add('hidden');document.querySelector('#end').classList.add('hidden');menuEl.classList.remove('hidden');camera.position.set(0,1.72,7);yaw=0;pitch=0;camera.rotation.set(0,0,0);updateHUD()}};
document.querySelector('#endMenu').onclick=()=>{document.querySelector('#end').classList.add('hidden');menuEl.classList.remove('hidden');clearEnemies();playing=false};
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||e.clientX>innerWidth*.36){lookId=e.pointerId;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)}});
canvas.addEventListener('pointermove',e=>{if(lookId===e.pointerId&&playing){let dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;yaw-=dx*lookSensitivity;pitch=Math.max(-1.15,Math.min(1.15,pitch-dy*lookSensitivity*.78))}});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(lookId===e.pointerId)lookId=null});
document.addEventListener('keydown',e=>{if(e.code==='KeyW'||e.code==='ArrowUp')move.f=1;if(e.code==='KeyS'||e.code==='ArrowDown')move.f=-1;if(e.code==='KeyA'||e.code==='ArrowLeft')move.s=-1;if(e.code==='KeyD'||e.code==='ArrowRight')move.s=1;if(e.code==='ShiftLeft')keysRun=true;if(e.code==='KeyR')reloadGun();if(e.code==='KeyQ')switchGun();if(e.code==='Space')shoot()});
document.addEventListener('keyup',e=>{if(['KeyW','ArrowUp','KeyS','ArrowDown'].includes(e.code))move.f=0;if(['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))move.s=0;if(e.code==='ShiftLeft')keysRun=false});
let resizeTimer;const handleViewportResize=()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(resizeRenderer,80)};window.addEventListener('resize',handleViewportResize,{passive:true});window.addEventListener('orientationchange',()=>setTimeout(resizeRenderer,250),{passive:true});window.visualViewport?.addEventListener('resize',handleViewportResize,{passive:true});
makeQuestProps();animate();
