// Gesture arbitration independent of React and rendering.
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const mix=(a,b,k)=>a+(b-a)*k;
export function handFeatures(l,aspect,label=''){
 const d=(p,q)=>Math.hypot((l[p].x-l[q].x)*aspect,l[p].y-l[q].y);
 const palm=Math.max(d(0,9),.0001);
 const center=(i,j)=>({x:1-(l[i].x+l[j].x)/2,y:(l[i].y+l[j].y)/2});
 return {label,wrist:center(0,0),tip:center(4,8),middleTip:center(4,12),pinch:d(4,8)/palm,middle:d(4,12)/palm,indexExtended:d(8,5)>d(6,5)*1.45,angle:Math.atan2(-(l[9].y-l[0].y),-(l[9].x-l[0].x)*aspect)};
}
const point=h=>[clamp((h.tip.x-.15)/.7,0,1),clamp((h.tip.y-.12)/.76,0,1)];
const middlePoint=h=>[clamp((h.middleTip.x-.15)/.7,0,1),clamp((h.middleTip.y-.12)/.76,0,1)];
function nearest(hands,previous){if(!previous)return hands[0];return hands.slice().sort((a,b)=>(dist(a.wrist,previous.wrist)+(a.label&&previous.label&&a.label!==previous.label? .12:0))-(dist(b.wrist,previous.wrist)+(b.label&&previous.label&&b.label!==previous.label? .12:0)))[0];}
export function createGestureEngine(){
 let primary=null,secondary=null,smooth=null,held=null,armed=true,secondaryArmed=true;
 function reset(){primary=null;secondary=null;smooth=null;held=null;armed=true;secondaryArmed=true;}
 function cancel(){held=null;armed=false;secondaryArmed=false;}
 function step(hands,api){
  if(!hands.length){reset();return {gesture:'No hand',cursor:null};}
  const prev=primary;
  primary=nearest(hands,primary);
  if(prev&&dist(primary.wrist,prev.wrist)>.24){held=null;smooth=null;armed=false;secondaryArmed=false;}
  const h=primary,others=hands.filter(x=>x!==h),prevSecondary=secondary;
  secondary=nearest(others,secondary)||null;
  const p=point(h);smooth=smooth?smooth.map((v,i)=>mix(v,p[i],.28)):p;
  const hit=api.pick(...smooth);
  const result=(gesture,cursor=smooth)=>({gesture,cursor});
  const scalePose=h.indexExtended&&h.pinch>.42;
  if(h.pinch>.43&&(!scalePose||h.middle>.43))armed=true;
  if(!held&&armed){
   const isScale=scalePose&&h.middle<.30;
   if(isScale||h.pinch<.28){
    armed=false;
    const target=isScale?api.pick(...middlePoint(h)):hit;
    const o=api.get(target.id)|| (isScale?api.get(api.selected()):null);
    if(o){api.select(o.id);held={id:o.id,kind:isScale?'scale':'grab',offset:o.position.map((v,i)=>v-hit.point[i]),angle:h.angle,scale:o.scale,aperture:Math.max(.12,h.middle),filteredAperture:h.middle,secondary:null};}
   }
  }
  if(!held)return result(hit.id?'Pinch to grab · twist to rotate':'Aim at an object');
  const b=held,o=api.get(b.id);if(!o){cancel();return result('Released');}
  if(b.kind==='scale'){
   if(!scalePose||h.middle>1.12){held=null;armed=false;return result('Released');}
   b.filteredAperture=mix(b.filteredAperture,h.middle,.3);
   o.scale=clamp(b.scale*Math.max(.12,b.filteredAperture)/b.aperture,.35,2.5);
   return result('Scaling · thumb + middle finger',middlePoint(h));
  }
  if(h.pinch>.43){held=null;armed=false;return result('Released');}
  const next=hit.point.map((v,i)=>v+b.offset[i]);
  o.position=[mix(o.position[0],next[0],.45),mix(o.position[1],next[1],.45),0];
  const delta=angleDelta(h.angle,b.angle);
  if(Math.abs(delta)>.025){const change=delta*.35;o.rotation[2]+=change;b.angle+=change;}
  if(!secondary||prevSecondary&&dist(secondary.wrist,prevSecondary.wrist)>.24){b.secondary=null;secondaryArmed=!secondary;}
  if(secondary){
   if(secondary.pinch>.43&&!b.secondary)secondaryArmed=true;
   if(secondaryArmed&&secondary.pinch<.28&&!b.secondary){secondaryArmed=false;b.secondary={scale:o.scale,aperture:Math.max(.12,secondary.pinch),filtered:secondary.pinch};}
   if(b.secondary){if(secondary.pinch>1.12){b.secondary=null;}else{b.secondary.filtered=mix(b.secondary.filtered,secondary.pinch,.3);o.scale=clamp(b.secondary.scale*Math.max(.12,b.secondary.filtered)/b.secondary.aperture,.35,2.5);return result('Grab + rotate + scale');}}
  }
  return result('Grab + move + wrist rotation');
 }
 return {step,cancel,reset};
}
