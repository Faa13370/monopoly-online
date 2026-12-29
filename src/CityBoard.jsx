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
 // All pieces are cast-metal miniatures. Player colour is reserved for the plinth.
 const silver=new THREE.MeshStandardMaterial({color:'#c9ccca',metalness:.94,roughness:.19});
 const bright=new THREE.MeshStandardMaterial({color:'#f0f1ed',metalness:.96,roughness:.13});
 const shadow=new THREE.MeshStandardMaterial({color:'#747c7c',metalness:.9,roughness:.26});
 const accent=new THREE.MeshStandardMaterial({color:'#a7aeac',metalness:.95,roughness:.16});
 const gold=new THREE.MeshStandardMaterial({color:'#d7b66d',metalness:.78,roughness:.22});
 const dark=new THREE.MeshStandardMaterial({color:'#252b2b',metalness:.68,roughness:.28});
 const add=(geo,material,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
 const box=(w,h,d,material,x,y,z,rx=0,ry=0,rz=0)=>add(new THREE.BoxGeometry(w,h,d),material,x,y,z,rx,ry,rz);
 const sphere=(r,material,x,y,z,sx=1,sy=1,sz=1)=>{const m=add(new THREE.SphereGeometry(r,20,14),material,x,y,z);m.scale.set(sx,sy,sz);return m;};
 const cyl=(rt,rb,h,material,x,y,z,seg=24,rx=0,rz=0)=>add(new THREE.CylinderGeometry(rt,rb,h,seg),material,x,y,z,rx,0,rz);
 const link=(a,b,r,material= silver,r2=r)=>{const d=new THREE.Vector3().subVectors(b,a);const m=add(new THREE.CylinderGeometry(r2,r,d.length(),12),material,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m;};
 const extrude=(points,depth,material,x=0,y=0,z=0,bevel=.018)=>{const s=new THREE.Shape();s.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)s.lineTo(points[i][0],points[i][1]);s.closePath();const geo=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:8});geo.computeVertexNormals();return add(geo,material,x,y,z);};
 // Turned, polished metal foot with a thin coloured player ring.
 cyl(.255,.27,.075,gold,0,.075,0,32);
 cyl(.212,.212,.025,dark,0,.124,0,32);
 cyl(.188,.188,.024,new THREE.MeshStandardMaterial({color,metalness:.45,roughness:.28}),0,.148,0,32);
 // A fine bright rim catches the light and separates the miniature from the board.
 cyl(.192,.192,.012,bright,0,.163,0,32);
 if(type===0){
  // Classic 1930s touring car: long bonnet, separate cabin, radiator and four spoked wheels.
  box(.48,.115,.205,silver,0,.255,0);
  box(.19,.12,.19,silver,-.015,.355,-.005);
  box(.145,.082,.012,shadow,-.015,.36,-.103);
  box(.145,.082,.012,shadow,-.015,.36,.093);
  box(.18,.025,.21,bright,.17,.29,0);
  box(.045,.09,.18,accent,.225,.27,0);
  box(.025,.11,.17,bright,.25,.27,0);
  for(const z of [-.116,.116])for(const x of [-.15,.15]){
   cyl(.068,.068,.035,dark,x,.215,z,20,Math.PI/2);
   cyl(.046,.046,.038,bright,x,.215,z,20,Math.PI/2);
   cyl(.012,.012,.04,shadow,x,.215,z,12,Math.PI/2);
   for(let k=0;k<8;k++){const a=k*Math.PI/4;link(new THREE.Vector3(x,.215,z),new THREE.Vector3(x+Math.cos(a)*.036,.215+Math.sin(a)*.036,z),.004,shadow);}
  }
  for(const z of [-.065,.065])sphere(.025,bright,.255,.29,z,.45,.7,.7);
  box(.07,.025,.025,shadow,-.24,.22,0);
  for(let k=0;k<5;k++)box(.012,.012,.012,bright,.24,.25,-.07+k*.035);
 }else if(type===1){
  // Top hat with a broad brim, tapered crown, hatband and top disc.
  add(new THREE.CylinderGeometry(.235,.235,.035,48),silver,0,.205,0);
  add(new THREE.CylinderGeometry(.145,.16,.27,40),silver,0,.355,0);
  add(new THREE.CylinderGeometry(.164,.164,.045,40),bright,0,.255,0);
  add(new THREE.CylinderGeometry(.145,.145,.032,40),shadow,0,.39,0);
  add(new THREE.CylinderGeometry(.12,.12,.025,40),bright,0,.505,0);
  add(new THREE.TorusGeometry(.148,.012,8,40),bright,0,.27,0);
  add(new THREE.TorusGeometry(.145,.009,8,40),accent,0,.46,0);
 }else if(type===2){
  // Scottie dog: compact terrier profile with muzzle, pointed ears, four legs and upright tail.
  sphere(.15,silver,-.015,.33,.025,1.35,.78,.8);
  sphere(.102,silver,.13,.43,-.09,1,.95,.9);
  sphere(.063,bright,.19,.405,-.17,1,.72,.8);
  sphere(.022,shadow,.21,.43,-.226);
  for(const x of [.095,.17])sphere(.017,dark,x,.46,-.17);
  for(const x of [-.115,.095])for(const z of [-.045,.105]){
   link(new THREE.Vector3(x,.29,z),new THREE.Vector3(x-.012,.17,z),.027,silver,.022);
   sphere(.025,bright,x-.012,.17,z,.9,.7,.9);
  }
  // pointed ears and recognisable Scottie beard
  add(new THREE.ConeGeometry(.042,.115,10),silver,.105,.535,-.105,0,0,-.25);
  add(new THREE.ConeGeometry(.042,.115,10),silver,.19,.535,-.105,0,0,.25);
  link(new THREE.Vector3(-.13,.39,.07),new THREE.Vector3(-.22,.49,.11),.024,silver,.018);
  sphere(.035,bright,.17,.36,-.205,.8,.6,.55);
  // collar and tiny round tag
  add(new THREE.TorusGeometry(.075,.012,8,24),gold,.11,.39,-.08,Math.PI/2,0,0);
  sphere(.018,bright,.11,.37,-.16);
 }else if(type===3){
  // Battleship: tapered hull, raised foredeck, bridge, smokestacks, masts and portholes.
  extrude([[-.28,.22],[-.23,.16],[.23,.16],[.29,.22],[.22,.29],[-.22,.29]],.18,silver,0,0,-.09,.018);
  box(.29,.055,.17,bright,-.015,.32,0);
  box(.16,.09,.13,silver,-.02,.39,0);
  box(.105,.07,.11,bright,-.035,.47,0);
  for(const x of [-.13,.09]){
   cyl(.034,.04,.13,accent,x,.49,0,16);
   cyl(.028,.028,.012,shadow,x,.56,0,16);
  }
  link(new THREE.Vector3(.02,.48,0),new THREE.Vector3(.02,.68,0),.012,bright);
  link(new THREE.Vector3(-.08,.4,0),new THREE.Vector3(-.08,.59,0),.01,bright);
  link(new THREE.Vector3(-.08,.55,0),new THREE.Vector3(.04,.55,0),.008,bright);
  for(let k=0;k<7;k++)sphere(.012,shadow,-.19+k*.06,.245,-.098,.8,.8,.5);
  for(let k=0;k<7;k++)sphere(.012,bright,-.19+k*.06,.245,.098,.8,.8,.5);
 }else if(type===4){
  // Work boot: shaped sole, toe, raised ankle and tall shaft with eyelets and laces.
  extrude([[-.25,.18],[-.23,.24],[-.05,.25],[.08,.22],[.19,.19],[.24,.18],[.24,.15],[-.25,.15]],.17,dark,0,0,-.085,.012);
  extrude([[-.22,.23],[-.18,.31],[-.04,.34],[.12,.29],[.22,.22],[.2,.19],[-.22,.19]],.15,silver,0,0,-.075,.02);
  extrude([[-.12,.29],[-.11,.53],[-.08,.59],[.09,.59],[.12,.54],[.12,.31],[.02,.29]],.145,silver,0,0,-.072,.018);
  box(.22,.035,.18,bright,0,.585,0);
  // raised tongue, stitched welt, metal eyelets and crossed laces
  box(.105,.18,.018,accent,-.015,.42,-.09);
  for(let n=0;n<4;n++){
   const y=.37+n*.045;
   sphere(.012,bright,-.07,y,-.09);
   sphere(.012,bright,.055,y,-.09);
   link(new THREE.Vector3(-.06,y,-.105),new THREE.Vector3(.045,y+.035,-.105),.006,bright);
   link(new THREE.Vector3(.055,y,-.105),new THREE.Vector3(-.05,y+.035,-.105),.006,shadow);
  }
  box(.42,.018,.19,bright,0,.19,0);
 }else if(type===5){
  // Cat: arched back, distinct feline head, pointed ears, four paws, collar and curled tail.
  sphere(.145,silver,-.005,.32,.025,1.25,.75,.72);
  sphere(.105,silver,.13,.435,-.09,1,.95,.9);
  for(const x of [.07,.18]){
   add(new THREE.ConeGeometry(.045,.13,12),silver,x,.535,-.095,0,0,x<.1?-.18:.18);
   add(new THREE.ConeGeometry(.018,.065,10),shadow,x,.54,-.105,0,0,x<.1?-.18:.18);
  }
  sphere(.022,shadow,.13,.445,-.184,.7,.8,.6);
  sphere(.012,dark,.09,.46,-.18);
  sphere(.012,dark,.17,.46,-.18);
  for(const x of [-.105,.105])for(const z of [-.035,.09]){
   link(new THREE.Vector3(x,.28,z),new THREE.Vector3(x-.01,.17,z),.025,silver,.02);
   sphere(.027,bright,x-.01,.165,z,.9,.55,.8);
  }
  // Upright curled tail, formed from a thick metal tube.
  const tailPts=[];for(let i=0;i<=20;i++){const t=i/20*Math.PI*1.65;tailPts.push(new THREE.Vector3(-.13+Math.sin(t)*.105,.34+Math.cos(t)*.13,.11));}
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tailPts),40,.023,10,false),silver);
  add(new THREE.TorusGeometry(.075,.012,8,24),gold,.13,.37,-.105,Math.PI/2,0,0);
  sphere(.018,bright,.13,.35,-.17);
 }else if(type===6){
  // Rubber duck: unmistakable rounded body, raised neck, head, bill and tiny wings.
  sphere(.17,silver,-.015,.3,.025,1.12,.78,.9);
  sphere(.105,silver,.015,.48,-.095,1,.98,.95);
  link(new THREE.Vector3(.015,.34,-.075),new THREE.Vector3(.015,.44,-.075),.052,silver);
  // broad flattened beak facing forward
  add(new THREE.ConeGeometry(.06,.13,12),gold,.015,.455,-.205,Math.PI/2,0,0);
  sphere(.014,dark,-.03,.5,-.18);
  sphere(.014,dark,.06,.5,-.18);
  sphere(.11,bright,-.14,.32,.045,.65,.55,.38);
  sphere(.11,bright,.12,.32,.045,.65,.55,.38);
  for(const x of [-.1,.1])link(new THREE.Vector3(x,.19,.025),new THREE.Vector3(x,.16,.025),.018,shadow);
  // subtle tail feather and moulded belly contour
  add(new THREE.ConeGeometry(.035,.085,10),bright,-.19,.39,.02,0,0,Math.PI/2);
 }else{
  // Streamlined vintage racing car: low body, cockpit, long bonnet, grille and detailed wheels.
  box(.48,.105,.205,silver,0,.245,0);
  box(.22,.09,.16,bright,-.045,.32,0);
  box(.12,.065,.13,shadow,-.045,.375,0);
  box(.18,.025,.21,bright,.17,.29,0);
  box(.035,.07,.18,accent,.235,.27,0);
  for(const z of [-.116,.116])for(const x of [-.15,.15]){
   cyl(.064,.064,.035,dark,x,.205,z,24,Math.PI/2);
   cyl(.044,.044,.038,bright,x,.205,z,24,Math.PI/2);
   cyl(.014,.014,.04,shadow,x,.205,z,12,Math.PI/2);
   for(let k=0;k<10;k++){const a=k*Math.PI/5;link(new THREE.Vector3(x,.205,z),new THREE.Vector3(x+Math.cos(a)*.034,.205+Math.sin(a)*.034,z),.0035,shadow);}
  }
  // twin racing stripes, exhausts and rear fin
  box(.025,.012,.205,bright,.035,.304,0);
  box(.025,.012,.205,bright,.09,.304,0);
  box(.08,.07,.025,silver,-.24,.29,0);
  for(const z of [-.07,.07])cyl(.012,.012,.09,shadow,-.19,.24,z,10,Math.PI/2);
  for(let k=0;k<5;k++)box(.009,.009,.012,shadow,.245,.25,-.05+k*.025);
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