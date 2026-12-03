import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Original, stylized teaching geometry. Not CAD, BIM or clinical anatomy.
const pi=Math.PI;
const box=(x,y,z)=>new T.BoxGeometry(x,y,z);
const sphere=(r=1)=>new T.SphereGeometry(r,32,24);
const cyl=(r,h,r2=r)=>new T.CylinderGeometry(r,r2,h,32);
const torus=(r,t)=>new T.TorusGeometry(r,t,12,48);
const tube=(pts,r)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),Math.max(16,pts.length*8),r,10,false);
const metal={metalness:.72,roughness:.28},paint={metalness:.16,roughness:.34},glass={transparent:true,opacity:.36,depthWrite:false,roughness:.16,metalness:.12};
function mesh(g,name,geo,color,p=[0,0,0],rot=[0,0,0],opt={}){const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.56,metalness:.04,...opt}));m.name=name;m.position.set(...p);m.rotation.set(...rot);g.add(m);return m;}
function batch(g,name,items,color,opt={}){if(!items.length)return null;const geos=items.map(([geo,p,rot])=>{if(rot)geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)));if(p)geo.translate(...p);return geo;});const merged=mergeGeometries(geos);geos.forEach(x=>x.dispose());if(!merged)throw Error('Incompatible model geometry: '+name);return mesh(g,name,merged,color,[0,0,0],[0,0,0],opt);}
const B=(x,y,z,p,r)=>[box(x,y,z),p,r];
const C=(r,h,p,rot,r2)=>[cyl(r,h,r2),p,rot];
function beam(a,b,r){const A=new T.Vector3(...a),Bv=new T.Vector3(...b),d=Bv.clone().sub(A);return [cyl(r,d.length()),A.add(Bv).multiplyScalar(.5).toArray(),new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())).toArray().slice(0,3)];}
function shaped(s,warp){const g=sphere(),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=warp(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,q[0]*s[0],q[1]*s[1],q[2]*s[2]);}p.needsUpdate=true;g.computeVertexNormals();return g;}
function architecture(type){
 const g=new T.Group(),n=type==='house'?2:3,W=2.6,D=1.8,H=.77,base=-n*H/2;
 for(let i=0;i<n;i++){
 const y=base+i*H,k='Floor '+(i+1)+' / ',wood='#b99b77',wall='#e4dfd5',frame='#3b4145';
 mesh(g,k+'Concrete slab',box(W,.09,D),'#c5c1b9',[0,y,0]);
 const boards=[];for(let j=0;j<15;j++)boards.push(B(W-.12,.018,.108,[0,y+.054,-.78+j*.111]));batch(g,k+'Oak flooring',boards,wood);
 batch(g,k+'Structural walls',[B(.09,.66,D,[-1.255,y+.38,0]),B(W,.66,.09,[0,y+.38,-.855]),B(.09,.66,.65,[1.255,y+.38,-.52]),B(.08,.66,.7,[.22,y+.38,-.48])],wall);
 const frames=[-.79,-.17].map(x=>B(.025,.61,.045,[x,y+.37,.875]));
 // Open-front presentation: glazing is on one side, not across the whole cutaway.
 batch(g,k+'Window frames',frames.concat([B(.65,.028,.045,[-.48,y+.67,.875]),B(.65,.028,.045,[-.48,y+.08,.875])]),frame,paint);
 batch(g,k+'Glazing',[B(.59,.55,.015,[-.48,y+.375,.875]),B(.016,.44,.57,[1.255,y+.43,.13])],'#9dc9d3',glass);
 batch(g,k+'Side window frame',[B(.04,.49,.028,[1.255,y+.43,-.17]),B(.04,.49,.028,[1.255,y+.43,.43]),B(.04,.026,.63,[1.255,y+.68,.13]),B(.04,.026,.63,[1.255,y+.18,.13])],frame);
 mesh(g,k+'Area rug',box(.94,.012,.66),'#9caaab',[-.52,y+.07,.24]);
 if(i===0){
 batch(g,k+'Living room sofa',[B(.79,.13,.35,[-.58,y+.15,.45]),B(.79,.27,.075,[-.58,y+.27,.60]),B(.09,.2,.35,[-.96,y+.23,.45]),B(.09,.2,.35,[-.20,y+.23,.45])],'#c8c4b8');
 batch(g,k+'Sofa cushions',[B(.34,.06,.25,[-.76,y+.245,.42]),B(.34,.06,.25,[-.40,y+.245,.42])],'#eee9dd');
 batch(g,k+'Coffee table',[B(.49,.045,.28,[-.57,y+.24,.02]),...[-.76,-.38].flatMap(x=>[-.08,.12].map(z=>B(.035,.16,.035,[x,y+.145,z])))],'#694d38');
 batch(g,k+'Kitchen cabinetry',[B(.8,.29,.34,[.72,y+.20,-.63]),B(.8,.20,.27,[.72,y+.58,-.67])],'#d5d5d0');
 mesh(g,k+'Stone countertop',box(.86,.045,.39),'#555a5c',[.72,y+.37,-.63]);
 batch(g,k+'Cabinet handles',[-.25,0,.25].map(dx=>B(.10,.022,.035,[.72+dx,y+.24,-.44])),'#a7adb0',metal);
 mesh(g,k+'Kitchen sink',box(.23,.018,.19),'#aeb9bf',[.55,y+.40,-.63],[0,0,0],metal);
 }else{
 batch(g,k+'Bed frame',[B(.72,.15,.93,[-.58,y+.14,-.19]),B(.76,.39,.06,[-.58,y+.29,-.66])],'#705440');
 mesh(g,k+'Mattress',box(.68,.12,.87),'#eee8dc',[-.58,y+.27,-.19]);
 mesh(g,k+'Duvet',box(.69,.06,.62),'#a1b6bd',[-.58,y+.36,.02]);
 batch(g,k+'Pillows',[B(.29,.07,.22,[-.75,y+.36,-.47]),B(.29,.07,.22,[-.41,y+.36,-.47])],'#f2eee6');
 batch(g,k+'Desk',[B(.63,.05,.30,[.78,y+.34,-.60]),B(.05,.27,.26,[.49,y+.19,-.60]),B(.05,.27,.26,[1.07,y+.19,-.60])],'#b59b7e');
 mesh(g,k+'Desk chair',box(.27,.08,.27),'#596b70',[.78,y+.20,-.22]);
 }
 if(i<n-1){const steps=[];for(let j=0;j<8;j++)steps.push(B(.31,.07,.11,[.91,y+.10+j*.087,.61-j*.12]));batch(g,k+'Staircase',steps,'#9b8063');batch(g,k+'Stair handrail',[beam([.72,y+.22,.65],[.72,y+.91,-.24],.018),...Array.from({length:4},(_,j)=>beam([.72,y+.1+j*.174,.61-j*.24],[.72,y+.23+j*.174,.61-j*.24],.012))],frame);}
 if(i>0){mesh(g,k+'Balcony slab',box(.85,.08,.37),'#b9b9b5',[.82,y,.99]);batch(g,k+'Balcony railing',[B(.85,.025,.025,[.82,y+.36,1.16]),...Array.from({length:5},(_,j)=>B(.02,.33,.025,[.42+j*.20,y+.19,1.16]))],frame);}
 }
 const top=base+n*H;mesh(g,'Exterior / Roof',box(W+.14,.10,D+.14),'#62696b',[0,top,0]);
 batch(g,'Exterior / Roof parapet',[B(W+.14,.09,.06,[0,top+.08,-.93]),B(.06,.09,D+.14,[-1.33,top+.08,0]),B(.06,.09,D+.14,[1.33,top+.08,0])],'#b9b7af');
 if(type==='house'){mesh(g,'Exterior / Terrace decking',box(.92,.018,.66),'#ad8d69',[.64,top+.061,.32]);batch(g,'Exterior / Terrace planters',[B(.32,.14,.25,[.98,top+.13,-.58]),B(.32,.14,.25,[.98,top+.13,.56])],'#8d8170');batch(g,'Exterior / Terrace foliage',[[sphere(.12),[.98,top+.24,-.58]],[sphere(.12),[.98,top+.24,.56]]],'#72936d');}
 return g;
}
function bridge(){const g=new T.Group();mesh(g,'Deck',box(3.3,.14,.76),'#8c949a',[0,-.27,0]);mesh(g,'Road surface',box(3.28,.025,.68),'#454a50',[0,-.185,0]);batch(g,'Lane markings',Array.from({length:12},(_,i)=>B(.12,.005,.016,[-1.48+i*.27,-.169,0])),'#e4dfc8');const piers=[],towers=[],cables=[],rail=[];for(const x of [-.85,.85]){piers.push(B(.24,.65,.48,[x,-.65,0]));for(const z of [-.32,.32]){towers.push(B(.105,1.35,.12,[x,.38,z]));for(const d of [-1,1])for(let i=1;i<=4;i++){const xx=x+d*i*.18;if(Math.abs(xx)<1.65)cables.push(beam([x,.98-i*.095,z],[xx,-.13,z],.011));}}towers.push(B(.12,.1,.76,[x,.94,0]));}for(const z of [-.37,.37]){rail.push(B(3.3,.035,.035,[0,.04,z]));for(let i=0;i<18;i++)rail.push(B(.022,.21,.022,[-1.6+i*.188,-.07,z]));}batch(g,'Concrete piers',piers,'#c6c3b9');batch(g,'Steel pylons',towers,'#e0ded7',paint);batch(g,'Stay cables',cables,'#b7c0c6',metal);batch(g,'Guardrails',rail,'#b9c2c6',metal);return g;}
const crankY=-.64,throwR=.16,rodLength=.60;
export function pistonPose(phase,index){const a=phase+(index===0||index===3?0:pi),pinY=crankY+throwR*Math.cos(a),pinZ=throwR*Math.sin(a),wristY=pinY+Math.sqrt(rodLength*rodLength-pinZ*pinZ);return {pinY,pinZ,wristY,rodY:(pinY+wristY)/2,rodZ:pinZ/2,rodAngle:Math.atan2(-pinZ,wristY-pinY)};}
function engine(){
 const g=new T.Group(),xs=[-.93,-.31,.31,.93],steel='#c3cbd0',dark='#667078';
 batch(g,'Crankshaft',[C(.095,2.75,[0,crankY,0],[0,0,pi/2]),...xs.flatMap(x=>[-.19,.19].map(dx=>C(.24,.095,[x+dx,crankY,0],[0,0,pi/2])))],steel,metal);
 mesh(g,'Flywheel',cyl(.42,.13),'#8d969e',[1.43,crankY,0],[0,0,pi/2],metal);
 batch(g,'Flywheel teeth',Array.from({length:36},(_,i)=>{const a=i*2*pi/36;return B(.14,.07,.048,[1.43,crankY+.43*Math.cos(a),.43*Math.sin(a)],[a,0,0]);}),'#aeb6bb',metal);
 batch(g,'Engine block cutaway',[B(2.67,.11,.83,[0,-.37,-.04]),B(2.67,.60,.12,[0,-.03,-.39]),B(.12,.60,.72,[-1.29,-.03,-.04]),B(.12,.60,.72,[1.29,-.03,-.04])],dark,paint);
 batch(g,'Block cooling ribs',Array.from({length:6},(_,i)=>B(2.57,.032,.09,[0,-.27+i*.096,-.48])),'#a1aab0',metal);
 batch(g,'Cylinder head', [B(2.68,.15,.88,[0,.70,-.04]),B(2.50,.06,.70,[0,.80,-.04])],'#8b979e',metal);
 batch(g,'Head fasteners',xs.flatMap(x=>[-.34,.30].map(z=>C(.047,.055,[x,.86,z]))),'#d7dce0',metal);
 for(let i=0;i<4;i++){const x=xs[i],p=pistonPose(0,i),suffix=i?' '+(i+1):'';
 const piston=batch(g,'Piston'+suffix,[C(.23,.30,[0,.15,0]),C(.22,.055,[0,.31,0])],steel,metal);piston.position.set(x,p.wristY,0);piston.userData.engineMotion={kind:'piston',index:i};
 const rings=batch(g,'Piston rings'+suffix,[.20,.25,.30].map(y=>[torus(.232,.013),[0,y,0],[pi/2,0,0]]),'#424a50',metal);rings.position.set(x,p.wristY,0);rings.userData.engineMotion={kind:'piston',index:i};
 const rod=batch(g,'Connecting rod'+suffix,[B(.10,rodLength,.09,[0,0,0]),C(.105,.12,[0,-rodLength/2,0],[0,0,pi/2]),C(.072,.12,[0,rodLength/2,0],[0,0,pi/2])],'#aeb9bf',metal);rod.position.set(x,p.rodY,p.rodZ);rod.rotation.x=p.rodAngle;rod.userData.engineMotion={kind:'rod',index:i};
 const pin=mesh(g,'Crank pin'+suffix,cyl(.085,.27),'#bfc7cd',[x,p.pinY,p.pinZ],[0,0,pi/2],metal);pin.userData.engineMotion={kind:'pin',index:i};
 mesh(g,'Spark plug'+suffix,cyl(.047,.23,.033),'#e4e2da',[x,.94,0],[0,0,0],paint);
 }
 batch(g,'Intake runners',xs.map(x=>[tube([[x,.49,-.48],[x,.65,-.63],[x,.79,-.63],[x,.90,-.48]],.055),[0,0,0]]),'#b5bfc4',metal);
 return g;
}
function gearShape(r,teeth){const s=new T.Shape();for(let i=0;i<teeth*4;i++){const a=i*2*pi/(teeth*4),rr=r*(i%4===0||i%4===3?.84:1.07);i?s.lineTo(rr*Math.cos(a),rr*Math.sin(a)):s.moveTo(rr*Math.cos(a),rr*Math.sin(a));}s.closePath();const h=new T.Path();h.absarc(0,0,r*.22,0,2*pi,true);s.holes.push(h);for(let j=0;j<5;j++){const a=j*2*pi/5,cut=new T.Path();cut.absarc(r*.52*Math.cos(a),r*.52*Math.sin(a),r*.12,0,2*pi,true);s.holes.push(cut);}const geo=new T.ExtrudeGeometry(s,{depth:.20,bevelEnabled:true,bevelThickness:.018,bevelSize:.015,bevelSegments:2,curveSegments:18});geo.translate(0,0,-.1);return geo;}
function gearbox(){const g=new T.Group();mesh(g,'Drive gear',gearShape(.61,14),'#c1c9cf',[-.56,0,0],[0,0,0],metal);mesh(g,'Driven gear',gearShape(.48,11),'#a3aeb7',[.56,0,0],[0,0,pi/11],metal);batch(g,'Bearing shafts',[C(.12,.64,[-.56,0,0],[pi/2,0,0]),C(.095,.64,[.56,0,0],[pi/2,0,0])],'#7f8991',metal);batch(g,'Housing rails',[B(2.55,.13,.60,[0,-.78,0]),B(.13,1.55,.12,[-1.24,0,-.23]),B(.13,1.55,.12,[1.24,0,-.23])],'#737d84',paint);batch(g,'Bearing collars',[C(.20,.10,[-.56,0,-.28],[pi/2,0,0]),C(.17,.10,[.56,0,-.28],[pi/2,0,0])],'#9ca8b0',metal);batch(g,'Housing bolts',[-1.14,1.14].flatMap(x=>[-.20,.20].map(z=>C(.045,.045,[x,-.695,z]))),'#d5d9dc',metal);return g;}
function robot(){const g=new T.Group(),orange='#e8a13e',gray='#525b62';mesh(g,'Base plate',cyl(.54,.15),'#8e969a',[0,-.92,0],[0,0,0],metal);mesh(g,'Rotating base',cyl(.38,.25),gray,[0,-.73,0],[0,0,0],paint);const a=[0,-.51,0],b=[.38,.27,0],c=[1.04,.57,0];for(const [name,p,r] of [['Shoulder',a,.23],['Elbow',b,.20],['Wrist',c,.14]]){mesh(g,name,cyl(r,.34),gray,p,[pi/2,0,0],metal);mesh(g,name+' cover',cyl(r*.78,.035),orange,[p[0],p[1],.19],[pi/2,0,0],paint);}for(const [name,A,Bv] of [['Lower arm',a,b],['Upper arm',b,c]]){const v=new T.Vector3(...Bv).sub(new T.Vector3(...A));mesh(g,name,box(.26,v.length(),.29),orange,A.map((x,i)=>(x+Bv[i])/2),[0,0,-Math.atan2(v.x,v.y)],paint);}batch(g,'Hydraulic links',[beam([-.18,-.54,.17],[.25,.15,.17],.055),beam([.25,.15,.17],[.35,.31,.17],.035)],'#bfc7cc',metal);batch(g,'Gripper',[B(.24,.16,.18,[1.23,.57,0]),B(.22,.055,.07,[1.42,.65,0]),B(.22,.055,.07,[1.42,.49,0])],gray,metal);return g;}
const tissue={roughness:.5,metalness:0};
function heart(){const g=new T.Group();const taper=(x,y,z)=>[x*(.79+.21*y)+.14*(1-y),y,z*(.84+.16*y)];for(const [name,p,s,color] of [['Left ventricle',[.25,-.28,-.04],[.54,.80,.52],'#a63c49'],['Right ventricle',[-.30,-.19,.13],[.49,.67,.43],'#bf515a'],['Left atrium',[.38,.40,-.19],[.38,.37,.38],'#ce6b72'],['Right atrium',[-.43,.39,.08],[.36,.43,.39],'#b75562']])mesh(g,'Chambers / '+name,shaped(s,taper),color,p,[0,0,-.13],tissue);
 mesh(g,'Vessels / Aorta',tube([[.23,.37,-.12],[.25,.73,-.13],[.15,1.05,-.08],[-.12,1.15,-.08],[-.35,.96,-.18]],.15),'#d78683',[0,0,0],[0,0,0],tissue);
 batch(g,'Vessels / Aortic branches',[[tube([[.12,1.05,-.09],[.16,1.25,-.08],[.23,1.39,-.08]],.057),[0,0,0]],[tube([[-.06,1.10,-.08],[-.12,1.32,-.08]],.055),[0,0,0]],[tube([[-.22,1.06,-.12],[-.35,1.26,-.12]],.05),[0,0,0]]],'#d78683',tissue);
 mesh(g,'Vessels / Pulmonary trunk',tube([[-.12,.28,.23],[-.17,.66,.26],[-.29,.88,.17],[-.61,.87,.05]],.125),'#8a9bb9',[0,0,0],[0,0,0],tissue);
 mesh(g,'Vessels / Superior vena cava',tube([[-.48,.42,-.10],[-.53,.75,-.14],[-.50,1.16,-.15]],.13),'#899cb9',[0,0,0],[0,0,0],tissue);
 mesh(g,'Vessels / Inferior vena cava',tube([[-.48,.14,-.23],[-.52,-.24,-.31],[-.43,-.56,-.30]],.12),'#8494b2',[0,0,0],[0,0,0],tissue);
 const arteries=[[[.11,.48,.43],[.04,.20,.52],[.12,-.14,.57],[.27,-.51,.43],[.33,-.80,.22]],[[.04,.20,.52],[-.22,.12,.55],[-.51,-.03,.46]],[ [.12,-.14,.57],[.37,-.22,.48],[.55,-.38,.33]],[[.27,-.51,.43],[.04,-.56,.42],[-.12,-.71,.24]]];
 batch(g,'Vessels / Coronary arteries',arteries.map((p,i)=>[tube(p,i===0?.025:.014),[0,0,0]]),'#edb3a0',tissue);
 batch(g,'Vessels / Cardiac veins',[[tube([[-.25,.41,.38],[-.34,.11,.47],[-.28,-.25,.43],[-.05,-.61,.32]],.025),[0,0,0]],[tube([[-.34,.11,.47],[-.54,.04,.30]],.015),[0,0,0]]],'#8296bb',tissue);return g;}
function lungs(){const g=new T.Group();for(const [name,sign] of [['Left lung',-1],['Right lung',1]]){const shape=shaped([.52,.92,.42],(x,y,z)=>[x*(.92-.20*y)+sign*.12*(1-y),y,z*(.90-.10*y)]);mesh(g,'Organs / '+name,shape,'#d49398',[sign*.53,-.10,0],[0,0,-sign*.10],tissue);mesh(g,'Organs / '+name+' fissure',tube([[sign*.24,.10,.31],[sign*.53,-.04,.43],[sign*.83,-.24,.30]],.015),'#aa686e');}
 mesh(g,'Airways / Trachea',tube([[0,1.14,0],[0,.79,0],[0,.45,.02]],.095),'#d8c2b0');
 batch(g,'Airways / Tracheal rings',Array.from({length:9},(_,i)=>[torus(.097,.013),[0,.48+i*.075,0],[pi/2,0,0]]),'#f0d9c4');
 for(const sign of [-1,1]){mesh(g,'Airways / Bronchus '+sign,tube([[0,.46,.04],[sign*.22,.30,.10],[sign*.49,.05,.17]],.073),'#e1c7b4');batch(g,'Airways / Bronchial branches '+sign,[[tube([[sign*.49,.05,.17],[sign*.64,.30,.23],[sign*.76,.48,.20]],.037),[0,0,0]],[tube([[sign*.49,.05,.17],[sign*.63,-.24,.26],[sign*.70,-.52,.21]],.035),[0,0,0]]],'#e6cbb7');}return g;}
function cell(){const g=new T.Group();const membrane=shaped([1.15,.91,.88],(x,y,z)=>{const r=1+.035*Math.sin(x*11+y*7)*Math.cos(z*8);return [x*r,y*r,z*r];});mesh(g,'Membrane / Cell membrane',membrane,'#79c5b2',[0,0,0],[0,0,0],{transparent:true,opacity:.20,depthWrite:false,roughness:.4});mesh(g,'Organelles / Nucleus',sphere(.39),'#8d78ba',[.12,.10,0]);mesh(g,'Organelles / Nucleolus',sphere(.15),'#d3a7de',[.24,.18,.30]);for(let i=0;i<5;i++){const a=i*2*pi/5,p=[.68*Math.cos(a),.54*Math.sin(a),.23*Math.sin(a*2)];mesh(g,'Organelles / Mitochondrion '+(i+1),shaped([.23,.12,.13],(x,y,z)=>[x,y,z]),'#dc9861',p,[0,0,a]);}
 const er=[];for(let j=0;j<4;j++){const pts=Array.from({length:15},(_,i)=>{const a=-1.4+i*.20;return [.12+(.46+j*.055)*Math.cos(a),.10+(.46+j*.055)*Math.sin(a),-.23+j*.03+.035*Math.sin(i*2)];});er.push([tube(pts,.025),[0,0,0]]);}batch(g,'Organelles / Endoplasmic reticulum',er,'#74a5ca');
 const golgi=[];for(let j=0;j<5;j++){const pts=Array.from({length:9},(_,i)=>[-.64+i*.055,-.33+j*.052+.04*Math.sin(i*pi/8),.37]);golgi.push([tube(pts,.024),[0,0,0]]);}batch(g,'Organelles / Golgi apparatus',golgi,'#d3a9c9');
 const vesicles=[];for(let i=0;i<12;i++){const a=i*2.399;vesicles.push([sphere(.035+(i%3)*.01),[.82*Math.cos(a),.64*Math.sin(a),.24*Math.sin(i*1.3)]]);}batch(g,'Organelles / Vesicles',vesicles,'#d8cc8c');return g;}
export function buildDetailedModel(type){switch(type){case 'house':case 'apartment':return architecture(type);case 'bridge':return bridge();case 'engine':return engine();case 'gearbox':return gearbox();case 'robot':return robot();case 'heart':return heart();case 'lungs':return lungs();case 'cell':return cell();default:return null;}}

export function floorLift(name,spread=0,levels=3){const m=name.match(/^Floor (\d+) \/ /);if(m)return (+m[1]-1)*spread*.7;if(name.startsWith('Exterior / Roof')||name.startsWith('Exterior / Terrace'))return levels*spread*.7;return 0;}
