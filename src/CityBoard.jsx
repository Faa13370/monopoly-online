import React,{useEffect,useRef} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';

const COLORS=['#e74b3c','#2585e8','#22b88a','#e4b43d','#9b62d0','#e879b0','#54a7a0','#e58b36'];
const names=['СТАРТ','Средиземноморье','Казна','Балтийский проспект','Налог','Вокзал','Ориентальная улица','Шанс','Верджиния-авеню','Коннектикут','ТЮРЬМА','Сент-Чарльз','Электрокомпания','Стейтс-авеню','Вирджиния','Вокзал','Сент-Джеймс','Казна','Теннесси','Нью-Йорк','СТОЯНКА','Кентукки','Шанс','Индиана','Иллинойс','Вокзал','Атлантик','Вентнор','Водоканал','Марвин','В ТЮРЬМУ','Пасифик','Норт-Каролина','Казна','Пенсильвания','Короткая линия','Шанс','Парк-плейс','Сверхналог','Бродвей'];
const groupColors={1:'#82c4dc',3:'#82c4dc',6:'#df8eae',8:'#df8eae',9:'#df8eae',11:'#e87958',13:'#e87958',14:'#e87958',16:'#e9bd59',18:'#e9bd59',19:'#e9bd59',21:'#c9574e',23:'#c9574e',24:'#c9574e',26:'#d9bd85',27:'#d9bd85',29:'#d9bd85',31:'#8dbb83',32:'#8dbb83',34:'#8dbb83',37:'#8589c2',39:'#8589c2'};
function pos(i){if(i===0)return[5,5];if(i<10)return[5-i,5];if(i===10)return[-5,5];if(i<20)return[-5,15-i];if(i===20)return[-5,-5];if(i<30)return[i-25,-5];if(i===30)return[5,-5];return[5,i-35];}
function mat(color,rough=.72){return new THREE.MeshStandardMaterial({color,roughness:rough});}
function box(w,h,d,color,x,y,z,group,extra={}){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);return m;}
function cylinder(rt,rb,h,color,x,y,z,group,seg=12){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat(color));m.position.set(x,y,z);m.castShadow=true;group.add(m);return m;}
function building(group,x,z,color,kind=0){
 const w=.48+((kind*13)%4)*.07,d=.48+((kind*7)%3)*.07,h=.55+((kind*17)%6)*.17;
 box(w,h,d,'#d9d2bd',x,h/2+.08,z,group);
 box(w+.035,.045,d+.035,color,x,h+.1,z,group);
 for(let yy=.25;yy<h;yy+=.24)for(let xx=-w/2+.09;xx<w/2-.03;xx+=.17){
  const face=box(.075,.09,.012,'#8fc2c7',x+xx,yy,z+d/2+.008,group);face.material=mat('#9ccbd0',.28);
  const rear=box(.075,.09,.012,'#8fc2c7',x+xx,yy,z-d/2-.008,group);rear.material=mat('#9ccbd0',.28);
  const face2=box(.012,.09,.075,'#8fc2c7',x+w/2+.008,yy,z+xx,group);face2.material=mat('#9ccbd0',.28);
  const side=box(.012,.09,.075,'#8fc2c7',x-w/2-.008,yy,z+xx,group);side.material=mat('#9ccbd0',.28);
 }
 // Roofline, entrance and small architectural details make blocks easier to distinguish.
 box(w*.35,.08,d*.35,'#6c716b',x,h+.17,z,group);
 box(.16,.25,.025,'#594a3b',x, .205,z+d/2+.022,group);
 box(.19,.035,.035,'#d9bd85',x,.34,z+d/2+.035,group);
 if(kind%3===0){
  box(w*.72,.055,.12,color,x,h*.68,z+d/2+.045,group);
  box(.08,.18,.08,'#8a938d',x-w*.3,h+.27,z,group);
  box(.08,.18,.08,'#8a938d',x+w*.3,h+.27,z,group);
 }else if(kind%3===1){
  box(.22,.12,.18,'#a7aaa3',x-w*.2,h+.25,z,group);
  box(.18,.09,.15,'#777f7c',x+w*.22,h+.23,z,group);
 }else{
  box(w*.55,.13,.035,'#f1dfb6',x,h*.78,z+d/2+.05,group);
  box(w*.48,.025,.045,color,x,h*.78-.09,z+d/2+.055,group);
 }
}
function makeToken(type,color,group){
 const g=new THREE.Group();group.add(g);
 const enamel=new THREE.MeshStandardMaterial({color,roughness:.24,metalness:.28});
 const dark=new THREE.MeshStandardMaterial({color:'#252b2b',roughness:.32,metalness:.55});
 const gold=new THREE.MeshStandardMaterial({color:'#d7b66d',roughness:.25,metalness:.72});
 const silver=new THREE.MeshStandardMaterial({color:'#b9c3c2',roughness:.22,metalness:.78});
 const add=(geometry,material,x,y,z,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
 const link=(a,b,r,material)=>{const d=new THREE.Vector3().subVectors(b,a);const m=add(new THREE.CylinderGeometry(r,r,d.length(),12),material,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m;};
 // A small polished brass plinth gives every piece the same premium board-game finish.
 add(new THREE.CylinderGeometry(.255,.27,.075,32),gold,0,.075,0);
 add(new THREE.CylinderGeometry(.205,.205,.025,32),dark,0,.124,0);
 add(new THREE.CylinderGeometry(.18,.18,.018,32),enamel,0,.145,0);
 if(type===0){
  // Vintage touring car.
  add(new THREE.BoxGeometry(.38,.13,.23),enamel,0,.245,0);
  add(new THREE.BoxGeometry(.22,.13,.19),enamel,-.015,.365,-.005);
  add(new THREE.BoxGeometry(.18,.085,.008),silver,-.015,.37,-.105);
  add(new THREE.BoxGeometry(.18,.085,.008),silver,-.015,.37,.095);
  for(const x of [-.13,.13])for(const z of [-.125,.125]){add(new THREE.CylinderGeometry(.052,.052,.035,16),dark,x,.205,z,Math.PI/2);add(new THREE.CylinderGeometry(.022,.022,.038,12),silver,x,.205,z,Math.PI/2);}
  add(new THREE.BoxGeometry(.055,.045,.012),gold,.19,.27,-.04);
  add(new THREE.BoxGeometry(.055,.045,.012),gold,.19,.27,.04);
 }else if(type===1){
  // Classic top hat.
  add(new THREE.CylinderGeometry(.23,.23,.045,32),dark,0,.19,0);
  add(new THREE.CylinderGeometry(.145,.16,.27,32),enamel,0,.345,0);
  add(new THREE.CylinderGeometry(.164,.164,.045,32),gold,0,.255,0);
  add(new THREE.CylinderGeometry(.12,.12,.025,32),dark,0,.49,0);
 }else if(type===2){
  // Ocean liner with raised bridge, deck and twin funnels.
  add(new THREE.CapsuleGeometry(.115,.31,4,12),enamel,0,.255,0,Math.PI/2);
  add(new THREE.BoxGeometry(.27,.09,.2),silver,0,.34,0);
  add(new THREE.BoxGeometry(.14,.11,.13),enamel,-.015,.43,0);
  add(new THREE.BoxGeometry(.09,.06,.12),silver,-.02,.51,0);
  for(const z of [-.065,.065]){add(new THREE.CylinderGeometry(.035,.04,.13,12),gold,.095,.44,z);add(new THREE.CylinderGeometry(.04,.04,.018,12),dark,.095,.51,z);}
  add(new THREE.BoxGeometry(.28,.025,.21),gold,0,.31,0);
 }else if(type===3){
  // Little terrier with four legs, body, head, muzzle and ears.
  add(new THREE.SphereGeometry(.17,18,14),enamel,0,.32,.015);
  add(new THREE.SphereGeometry(.115,16,12),enamel,0,.43,-.145);
  add(new THREE.SphereGeometry(.065,12,10),silver,0,.39,-.235);
  for(const x of [-.105,.105]){link(new THREE.Vector3(x,.29,.08),new THREE.Vector3(x,.17,.08),.035,enamel);add(new THREE.SphereGeometry(.055,10,8),enamel,x,.535,-.14,x<0?0:0,0,x<0?-.35:.35);}
  add(new THREE.SphereGeometry(.027,10,8),dark,-.045,.45,-.235);
  add(new THREE.SphereGeometry(.027,10,8),dark,.045,.45,-.235);
  link(new THREE.Vector3(.12,.34,.1),new THREE.Vector3(.2,.43,.17),.025,enamel);
 }else if(type===4){
  // Tall lace-up boot.
  add(new THREE.BoxGeometry(.32,.075,.19),dark,.025,.19,-.035);
  add(new THREE.BoxGeometry(.2,.16,.17),enamel,-.045,.285,-.045);
  add(new THREE.BoxGeometry(.13,.28,.15),enamel,-.115,.42,.005);
  add(new THREE.BoxGeometry(.145,.035,.16),gold,-.115,.29,.005);
  for(let n=0;n<3;n++)add(new THREE.SphereGeometry(.012,8,6),silver,-.115,.35+n*.055,-.078);
  add(new THREE.BoxGeometry(.1,.035,.16),dark,-.115,.565,.005);
 }else if(type===7){
  // Compact racing car, distinct from the classic touring car at index 0.
  add(new THREE.BoxGeometry(.39,.12,.23),enamel,0,.245,0);
  add(new THREE.BoxGeometry(.19,.105,.17),dark,-.015,.35,0);
  add(new THREE.BoxGeometry(.13,.075,.16),silver,-.02,.36,0);
  add(new THREE.BoxGeometry(.11,.035,.25),gold,-.17,.31,0);
  add(new THREE.BoxGeometry(.11,.035,.25),gold,.17,.31,0);
  for(const x of [-.13,.13])for(const z of [-.125,.125]){
   add(new THREE.CylinderGeometry(.05,.05,.035,16),dark,x,.205,z,Math.PI/2);
   add(new THREE.CylinderGeometry(.021,.021,.038,12),silver,x,.205,z,Math.PI/2);
  }
  add(new THREE.BoxGeometry(.055,.045,.012),gold,.19,.27,-.045);
  add(new THREE.BoxGeometry(.055,.045,.012),gold,.19,.27,.045);
}else if(type===5){
  // Compact feline silhouette with pointed ears and curled tail.
  add(new THREE.SphereGeometry(.145,18,14),enamel,0,.29,.035);
  add(new THREE.SphereGeometry(.115,16,12),enamel,0,.43,-.09);
  for(const x of [-.075,.075])add(new THREE.ConeGeometry(.052,.14,8),enamel,x,.55,-.1,-.12,0,x<0?-.22:.22);
  add(new THREE.SphereGeometry(.022,10,8),dark,-.045,.445,-.19);
  add(new THREE.SphereGeometry(.022,10,8),dark,.045,.445,-.19);
  const tail=new THREE.TorusGeometry(.095,.025,8,18,Math.PI*1.55);add(tail,enamel,-.12,.35,.13,Math.PI/2,0,-.5);
  for(const x of [-.09,.09])link(new THREE.Vector3(x,.25,.04),new THREE.Vector3(x,.16,.04),.03,enamel);
 }else{
  // Small duck with rounded body, neck, head and bright bill.
  add(new THREE.SphereGeometry(.17,18,14),enamel,0,.29,.025);
  add(new THREE.CylinderGeometry(.055,.07,.17,14),enamel,0,.43,-.095);
  add(new THREE.SphereGeometry(.105,16,12),enamel,0,.52,-.105);
  add(new THREE.ConeGeometry(.055,.14,8),gold,0,.49,-.22,Math.PI/2);
  add(new THREE.SphereGeometry(.018,8,6),dark,-.045,.54,-.195);
  add(new THREE.SphereGeometry(.018,8,6),dark,.045,.54,-.195);
  add(new THREE.BoxGeometry(.22,.035,.09),gold,0,.19,.02);
 }
 g.position.y=.1;return g;
}
export default function CityBoard({players,properties,selectedSpace,onSelectSpace,activePlayerId,onMovementComplete}){
 const host=useRef(null);const playersRef=useRef(players);const propertiesRef=useRef(properties);const selectRef=useRef(onSelectSpace);const selectedRef=useRef(selectedSpace);const activeRef=useRef(activePlayerId);const movementDoneRef=useRef(onMovementComplete);movementDoneRef.current=onMovementComplete;playersRef.current=players;propertiesRef.current=properties;selectRef.current=onSelectSpace;selectedRef.current=selectedSpace;activeRef.current=activePlayerId;
 useEffect(()=>{
  const root=host.current;if(!root)return;
  const scene=new THREE.Scene();scene.background=new THREE.Color('#d8e4dc');scene.fog=new THREE.Fog('#d8e4dc',18,34);
  const camera=new THREE.PerspectiveCamera(39,root.clientWidth/root.clientHeight,.1,100);camera.position.set(11,13,14);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));renderer.setSize(root.clientWidth,root.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;root.appendChild(renderer.domElement);
  const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.07;controls.minDistance=9;controls.maxDistance=24;controls.maxPolarAngle=Math.PI*.46;controls.target.set(0,0,0);
  scene.add(new THREE.HemisphereLight('#ffffff','#738779',2.1));const sun=new THREE.DirectionalLight('#fff2d5',3.2);sun.position.set(-7,14,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-12;sun.shadow.camera.right=12;sun.shadow.camera.top=12;sun.shadow.camera.bottom=-12;scene.add(sun);
  const city=new THREE.Group();scene.add(city);
  const ground=new THREE.Mesh(new THREE.BoxGeometry(12.2,.35,12.2),mat('#1c4939'));ground.position.y=-.25;ground.receiveShadow=true;city.add(ground);
  const lawn=new THREE.Mesh(new THREE.BoxGeometry(10.7,.08,10.7),mat('#9bb98b'));lawn.position.y=-.04;city.add(lawn);
  // Streets and sidewalks around the square.
  const road=mat('#48504f'),walk=mat('#d9d0b8');
  for(let i=0;i<4;i++){const strip=new THREE.Mesh(new THREE.BoxGeometry(10.8,.035,.56),road);strip.position.set(0,.02,i%2?5.35:-5.35);city.add(strip);const strip2=new THREE.Mesh(new THREE.BoxGeometry(.56,.035,10.8),road);strip2.position.set(i<2?5.35:-5.35,.02,0);city.add(strip2);}
  // Downtown streets with raised sidewalks, lane markings and street lamps.
  box(10.3,.055,.62,'#444c4b',0,.055,0,city);box(.62,.055,10.3,'#444c4b',0,.057,0,city);
  box(10.3,.035,.16,'#c7c1ad',0,.09,.39,city);box(10.3,.035,.16,'#c7c1ad',0,.09,-.39,city);
  box(.16,.035,10.3,'#c7c1ad',.39,.09,0,city);box(.16,.035,10.3,'#c7c1ad',-.39,.09,0,city);
  for(let n=-4;n<=4;n++){box(.36,.012,.035,'#e6d9a8',n*1.05,.092,0,city);box(.035,.012,.36,'#e6d9a8',0,.094,n*1.05,city);}
  for(const [lx,lz] of [[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]]){cylinder(.035,.045,.58,'#414a48',lx,.4,lz,city,8);box(.23,.07,.13,'#e8d9a5',lx,.72,lz,city);}
  // Inner city blocks, low-poly but fully 3D.
  for(let z=-3;z<=3;z+=2)for(let x=-3;x<=3;x+=2){if(Math.abs(x)<1&&Math.abs(z)<1)continue;const park=(x+z)%4===0;if(park){box(1.45,.08,1.45,'#78a76d',x,.08,z,city);for(let k=0;k<3;k++){cylinder(.045,.07,.35,'#76553a',x+(k-1)*.3,.28,z,city);const crown=new THREE.Mesh(new THREE.SphereGeometry(.23,8,6),mat('#397d4e'));crown.position.set(x+(k-1)*.3,.55,z);city.add(crown);}}else building(city,x,z,['#c9b99b','#aebdc1','#d1b28e','#a7b8aa'][(x*x+z*z)%4],Math.abs(x*7+z*11));}
  // Board spaces, property lots, stations and landmark buildings.
  const tiles=[],tokenGroups=new Map(),propertyVisuals=new Map(),selection=new THREE.Mesh(new THREE.RingGeometry(.42,.49,40),new THREE.MeshBasicMaterial({color:'#f5c34c',side:THREE.DoubleSide,transparent:true,opacity:.95}));selection.rotation.x=-Math.PI/2;selection.position.y=.31;selection.visible=false;city.add(selection);
  for(let i=0;i<40;i++){const [x,z]=pos(i),isCorner=[0,10,20,30].includes(i);const tile=new THREE.Group();tile.position.set(x,0,z);city.add(tile);tiles.push(tile);
   box(.91,.14,.91,'#eee5cf',0,.12,0,tile);box(.91,.025,.91,'#a99a78',0,.2,0,tile);
   if(groupColors[i])box(.76,.07,.13,groupColors[i],0,.27,-.32,tile);
   if([5,15,25,35].includes(i)){box(.45,.25,.38,'#e9e3d4',0,.37,0,tile);box(.3,.08,.42,'#a34c3d',0,.53,0,tile);for(let k=-1;k<=1;k++)box(.025,.22,.36,'#777b78',k*.12,.39,.02,tile);}
   else if([0,10,20,30].includes(i)){building(tile,0,.02,'#c9a66c',i);if(i===10||i===30){box(.7,.12,.7,'#8c9a88',0,.3,0,tile);for(let k=-1;k<=1;k++)box(.05,.4,.05,'#555e58',k*.25,.52,.3,tile);}}
   let lotBase=null;
   if(![0,2,4,5,7,10,15,17,20,22,25,30,33,35,36,38].includes(i)){
    // Put the property's building beside its tile, toward the city interior.
    const inward=i<10?[0,-1]:i<20?[1,0]:i<30?[0,1]:[-1,0];
    const lot=new THREE.Group();lot.position.set(inward[0]*1.05,0,inward[1]*1.05);tile.add(lot);
    lotBase=box(.78,.08,.78,'#8eaa83',0,.08,0,lot);
    building(lot,0,.1,groupColors[i]||'#b8b8a8',i);
   }
   if([2,7,17,22,33,36].includes(i)){cylinder(.22,.22,.05,'#d7b85f',0,.34,0,tile,20);const q=box(.05,.3,.05,'#fff0b0',0,.52,0,tile);q.rotation.z=.4;}
   const ownerMark=cylinder(.17,.17,.045,'#ffffff',.25,.34,.25,tile,18);ownerMark.visible=false;
   const inward=i<10?[0,-1]:i<20?[1,0]:i<30?[0,1]:[-1,0];const houseLot=new THREE.Group();houseLot.position.set(inward[0]*1.05,0,inward[1]*1.05);tile.add(houseLot);
   const houseMarks=[];for(let n=0;n<4;n++){const h=box(.16,.18,.16,'#3f9b55',-.48+(n%2)*.96,.23,-.48+Math.floor(n/2)*.96,houseLot);h.visible=false;houseMarks.push(h);}
   const hotelMark=box(.25,.34,.25,'#d64a3d',.48,.31,.48,houseLot);hotelMark.visible=false;propertyVisuals.set(i,{ownerMark,houseMarks,hotelMark,lotBase});
  }
  // Tokens have distinct silhouettes and interpolate tile-by-tile.
  playersRef.current.forEach((p,index)=>{const g=new THREE.Group();const initial=pos(p.position||0);g.position.set(initial[0],.25,initial[1]);g.userData.position=p.position||0;city.add(g);const color=p.color||COLORS[index%8];const model=makeToken((p.piece_id??index)%8,color,g);const halo=new THREE.Mesh(new THREE.RingGeometry(.34,.47,40),new THREE.MeshBasicMaterial({color:'#ffe06a',side:THREE.DoubleSide,transparent:true,opacity:.95,depthWrite:false}));halo.rotation.x=-Math.PI/2;halo.position.y=.035;g.add(halo);const marker=new THREE.Mesh(new THREE.ConeGeometry(.085,.18,4),new THREE.MeshBasicMaterial({color:'#ffe06a',transparent:true,opacity:.96,depthWrite:false}));marker.position.set(0,.86,0);g.add(marker);const jailRing=new THREE.Mesh(new THREE.RingGeometry(.49,.58,40),new THREE.MeshBasicMaterial({color:'#d94336',side:THREE.DoubleSide,transparent:true,opacity:.95,depthWrite:false}));jailRing.rotation.x=-Math.PI/2;jailRing.position.y=.045;jailRing.visible=!!p.is_in_jail;g.add(jailRing);tokenGroups.set(p.id,{group:g,model,halo,marker,jailRing,from:p.position||0,to:p.position||0,start:performance.now(),duration:0});});
  // Label plates are 3D geometry, no emoji or raster token sprites.
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();const pickables=[];
  tiles.forEach((t,i)=>{t.userData.spaceIndex=i;pickables.push(t.children[0]);});
  function click(e){const r=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width)*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(pickables,false);if(hits.length){const idx=pickables.indexOf(hits[0].object);if(idx>=0)selectRef.current?.(idx);}}
  renderer.domElement.addEventListener('click',click);
  let frame=0;let alive=true;let following=false;let lastSelected=null;const followTarget=new THREE.Vector3();const cameraOffset=new THREE.Vector3(7,8,8);
  function selectedFocusValue(value){return value!==null&&value!==undefined;}
  function animate(now){if(!alive)return;frame=requestAnimationFrame(animate);controls.update();
   propertyVisuals.forEach((v,index)=>{const prop=propertiesRef.current.find(p=>p.board_index===index);const owner=prop?.owner_player_id?playersRef.current.find(p=>p.id===prop.owner_player_id):null;v.ownerMark.visible=!!owner;if(owner)v.ownerMark.material.color.set(owner.color||'#ffffff');if(v.lotBase){v.lotBase.material.color.set(owner?.color||'#8eaa83');v.lotBase.material.emissive.set(owner?.color||'#000000');v.lotBase.material.emissiveIntensity=owner?0.12:0;}v.houseMarks.forEach((h,n)=>{h.visible=!!prop&&!prop.has_hotel&&n<(prop.houses||0);if(owner){h.material.color.set(owner.color||'#3f9b55');h.material.emissive.set(owner.color||'#3f9b55');h.material.emissiveIntensity=.42;}});v.hotelMark.visible=!!prop?.has_hotel;if(owner){v.hotelMark.material.color.set(owner.color||'#d64a3d');v.hotelMark.material.emissive.set(owner.color||'#d64a3d');v.hotelMark.material.emissiveIntensity=.38;}});
   const selected=selectedRef.current;if(selected!==null&&selected!==undefined){const sp=pos(selected);selection.position.set(sp[0],.32,sp[1]);selection.visible=true;}else selection.visible=false;if(selected!==lastSelected){lastSelected=selected;if(selected!==null&&selected!==undefined){following=false;followTarget.set(...pos(selected));}}
   tokenGroups.forEach((t,id)=>{const p=playersRef.current.find(x=>x.id===id);if(!p)return;const target=Math.max(0,Math.min(39,p.position||0));if(t.to!==target){t.from=t.group.userData.position??t.to;t.to=target;t.start=now;t.duration=650*Math.max(1,(target-t.from+40)%40);t.group.userData.position=t.from;}
    let progress=t.duration?Math.min(1,(now-t.start)/t.duration):1;const steps=(t.to-t.from+40)%40;const stepProgress=progress*steps;const whole=Math.floor(stepProgress),part=stepProgress-whole;const a=(t.from+whole)%40,b=(a+1)%40;const pa=pos(a),pb=pos(b);const x=pa[0]+(pb[0]-pa[0])*part,z=pa[1]+(pb[1]-pa[1])*part;t.group.position.set(x,.25+Math.sin(part*Math.PI)*.16,z);t.model.rotation.y=Math.sin(now*.003)*.08;const isActive=id===activeRef.current;const jailed=!!p.is_in_jail;t.jailRing.visible=jailed;t.halo.material.color.set(isActive?'#ffe06a':(p.color||'#ffffff'));t.halo.material.opacity=isActive?.98:.55;t.halo.scale.setScalar(isActive?1.18+Math.sin(now*.006)*.12:1);t.marker.visible=isActive;t.marker.material.color.set(p.color||COLORS[0]);t.marker.position.y=.84+Math.sin(now*.005)*.045;t.marker.scale.setScalar(1+Math.sin(now*.005)*.045);if(progress>=1){if(t.duration>0&&id===activeRef.current)movementDoneRef.current?.();t.duration=0;t.group.userData.position=t.to;}});
   const active=tokenGroups.get(activeRef.current);const activePos=active?.group.position;if(active&&active.duration>0){following=true;followTarget.set(activePos.x,0,activePos.z);controls.target.lerp(followTarget,.055);const desired=followTarget.clone().add(cameraOffset);camera.position.lerp(desired,.045);}else if(following){following=false;}
   renderer.render(scene,camera);
  }animate(performance.now());
  const resize=()=>{const w=root.clientWidth,h=root.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};const ro=new ResizeObserver(resize);ro.observe(root);
  return()=>{alive=false;cancelAnimationFrame(frame);ro.disconnect();renderer.domElement.removeEventListener('click',click);controls.dispose();renderer.dispose();root.removeChild(renderer.domElement);};
 },[]);
 return <div className="city-board-wrap"><div className="city-hud"><span>3D ГОРОД</span><small>Потяни, чтобы повернуть · масштабируй двумя пальцами</small></div><div ref={host} className="city-board-canvas"/></div>;
}