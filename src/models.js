import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.38,metalness:.12});
function part(root,name,geometry,color,p=[0,0,0],r=[0,0,0]){const m=new T.Mesh(geometry,mat(color));m.name=name;m.position.set(...p);m.rotation.set(...r);root.add(m);return m;}
const ball=(r)=>new T.SphereGeometry(r,32,24);
const cyl=(r,h)=>new T.CylinderGeometry(r,r,h,32);
const box=(x,y,z)=>new T.BoxGeometry(x,y,z);
export function buildModel(type){const g=new T.Group();
 switch(type){
 case 'cube':part(g,'Cube',box(1.55,1.55,1.55),'#00dfb5');break;
 case 'sphere':part(g,'Sphere',ball(.95),'#478dff');break;
 case 'torus':part(g,'Torus',new T.TorusGeometry(.72,.26,24,48),'#b17aff');break;
 case 'earth':{
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;const c=canvas.getContext('2d');c.fillStyle='#164b91';c.fillRect(0,0,1024,512);c.fillStyle='#69a16c';
  // Schematic continent silhouettes, not geographic data.
  for(const poly of [[[100,105],[170,70],[255,95],[295,155],[240,205],[180,182],[140,145]],[[265,220],[335,247],[350,300],[295,400],[265,320]],[[470,110],[530,75],[650,85],[790,112],[900,145],[820,205],[720,170],[650,220],[570,175]],[[485,205],[565,210],[605,270],[555,365],[505,300]],[[800,320],[875,300],[915,350],[840,375]]]){c.beginPath();poly.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}c.fillStyle='#e8f3ff';c.fillRect(0,0,1024,22);c.fillRect(0,480,1024,32);const m=part(g,'Globe',ball(1),'#ffffff');m.material.map=new T.CanvasTexture(canvas);m.material.map.colorSpace=T.SRGBColorSpace;break;}
 case 'solar':{part(g,'Sun',ball(.38),'#ffbb44',[-1.5,0,0]).material.emissive.set('#ff8b22');['Mercury','Venus','Earth','Mars','Jupiter','Saturn','Uranus','Neptune'].forEach((name,i)=>part(g,name,ball([.08,.12,.13,.10,.25,.22,.17,.16][i]),['#999999','#d9ac64','#4688ff','#c45738','#d6aa80','#ebd49f','#7bc8dd','#4265c4'][i],[-.9+i*.33,Math.sin(i)*.35,Math.cos(i)*.25]));break;}
 case 'engine':part(g,'Crankshaft',cyl(.16,1.8),'#9aa8b6',[0,-.65,0],[0,0,Math.PI/2]);part(g,'Crank disk',cyl(.4,.16),'#74869c',[0,-.65,0],[0,0,Math.PI/2]);part(g,'Connecting rod',box(.2,.8,.16),'#b4c5d8',[0,-.05,0]);part(g,'Piston',cyl(.42,.52),'#d2deea',[0,.63,0]);for(let i=0;i<3;i++)part(g,'Piston ring '+(i+1),new T.TorusGeometry(.42,.025,12,40),'#39485b',[0,.67+i*.08,0],[Math.PI/2,0,0]);break;
 case 'dna':for(let i=0;i<18;i++){const a=i*.52,y=(i-8.5)*.115,x=.44*Math.cos(a),z=.44*Math.sin(a);part(g,'Strand A '+i,ball(.09),'#48e7cc',[x,y,z]);part(g,'Strand B '+i,ball(.09),'#a78bfa',[-x,y,-z]);const rod=part(g,'Base pair '+i,cyl(.035,.88),i%2?'#f6c86d':'#5da4ff',[0,y,0]);rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(x,0,z).normalize());}break;
 case 'robot':part(g,'Base',cyl(.55,.22),'#64748b',[0,-.85,0]);part(g,'Shoulder',ball(.25),'#ffc35a',[0,-.55,0]);part(g,'Lower arm',box(.22,.85,.28),'#e6a13b',[.2,-.15,0],[0,0,-.45]);part(g,'Elbow',ball(.21),'#64748b',[.4,.25,0]);part(g,'Upper arm',box(.72,.2,.22),'#e6a13b',[.72,.4,0],[0,0,.35]);part(g,'Wrist',ball(.16),'#64748b',[1.08,.53,0]);break;
 default:part(g,'Loading model',box(.6,.6,.6),'#63758a');
 }return g;}
export async function loadAsset(asset){const manager=new T.LoadingManager();const origin=location.origin;manager.setURLModifier(url=>{if(url.startsWith('data:')||url.startsWith('blob:'))return url;const u=new URL(url,origin);if(u.origin!==origin||!u.pathname.startsWith('/assets-local/'))throw Error('External model resources blocked');return u.href;});const gltf=await new GLTFLoader(manager).loadAsync('/assets-local/'+asset.id);const g=gltf.scene;g.updateMatrixWorld(true);const b=new T.Box3().setFromObject(g),s=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());const norm=new T.Group();const factor=2/Math.max(s.x,s.y,s.z,.0001);g.position.sub(center);norm.add(g);norm.scale.setScalar(factor);const root=new T.Group();root.add(norm);return root;}
export function components(root){const out=[];root.traverse(o=>{if(o.isMesh){o.userData.rest=o.position.clone();o.userData.baseMaterials=(Array.isArray(o.material)?o.material:[o.material]).map(m=>m.clone());o.material=Array.isArray(o.material)?o.userData.baseMaterials:o.userData.baseMaterials[0];o.userData.original=o.userData.baseMaterials.map(m=>({color:m.color?.clone(),metalness:m.metalness,roughness:m.roughness,opacity:m.opacity,transparent:m.transparent}));out.push(o);}});return out;}
export function dispose(root){const geometries=new Set(),materials=new Set(),textures=new Set();root.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material]){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}}});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());}
