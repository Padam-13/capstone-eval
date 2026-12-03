export function clamp(v,min,max){return Math.max(min,Math.min(max,v));}

export function angleDelta(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b));}

export function handFeatures(l,aspect,label=''){
 const d=(i,j)=>Math.hypot((l[i].x-l[j].x)*aspect,l[i].y-l[j].y);
 const palm=Math.max((d(0,9)+d(5,17))/2,.0001);
 const center=(i,j)=>({x:1-(l[i].x+l[j].x)/2,y:(l[i].y+l[j].y)/2});
 const bent=(m,p,t)=>d(t,0)<d(p,0)*1.13 || d(t,m)<d(p,m)*1.25;
 const curled=[bent(5,6,8),bent(9,10,12),bent(13,14,16),bent(17,18,20)];
 return {label,wrist:center(0,0),tip:center(4,8),center:center(5,17),index:center(8,8),pointing:!curled[0]&&curled.slice(1).every(Boolean),roll:Math.atan2(l[17].y-l[5].y,(l[5].x-l[17].x)*aspect),pinch:d(4,8)/palm,fist:curled.every(Boolean),zoomPose:!curled.slice(1).every(Boolean)};
}

export function createGestureEngine(){
 const mix=(a,b,k)=>a+(b-a)*k,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const cursorFor=h=>[clamp((h.tip.x-.15)/.7,0,1),clamp((h.tip.y-.12)/.76,0,1)];
 let held=null,armed=true,smooth=null,rightPrev=null,leftPrev=null,missingAt=null,last=null,candidate=null,candidateAt=0,pointId=null,pointAt=0;
 function reset(){held=null;armed=true;smooth=null;rightPrev=null;leftPrev=null;missingAt=null;last=null;candidate=null;candidateAt=0;}
 function cancel(){held=null;armed=false;candidate=null;pointId=null;}
 function step(hands,api,now=performance.now()){
  const dt=last===null?1/30:clamp((now-last)/1000,.001,.08);last=now;
  const alpha=1-Math.exp(-dt/.075);
  const right=hands.find(h=>h.label==='Right'),left=hands.find(h=>h.label==='Left');
  const result=(gesture,cursor=smooth)=>({gesture,cursor,locked:!!held?.locked,heldId:held?.id||null});
  if(!right){pointId=null;
   if(missingAt===null)missingAt=now;
   if(now-missingAt>180){held=null;armed=false;smooth=null;rightPrev=null;candidate=null;}
   return result(held?'Tracking paused · hold steady':'Show right hand',null);
  }
  const gap=missingAt!==null;missingAt=null;if(gap){candidate=null;pointId=null;if(held){held.mode=null;held.base=null;}}
  if(rightPrev&&dist(right.wrist,rightPrev.wrist)>.25){cancel();smooth=null;}
  rightPrev=right;
  const p=cursorFor(right);smooth=smooth&&!gap?smooth.map((v,i)=>mix(v,p[i],alpha)):p;
  const hit=api.pick(...smooth);const opt=api.settings?.()||{},axis=opt.axis||'free',gain=opt.precise?.25:1;if(!held&&right.pointing&&right.pinch>.45&&right.index){const target=api.pick(...cursorFor({...right,tip:right.index}));if(target.id!==pointId){pointId=target.id;pointAt=now;}if(target.id&&now-pointAt>350)api.select(target.id);}else{pointId=null;}
  if(right.pinch>.45){held=null;armed=true;candidate=null;return result(hit.id?'Right pinch to grab':'Aim at an object');}
  if(!held&&armed&&right.pinch<.27){armed=false;const o=api.get(hit.id);if(o){api.select(o.id);held={id:o.id,offset:o.position.map((v,i)=>v-hit.point[i]),locked:false,mode:null,base:null,start:o.position.slice(),anchor:hit.point.slice()};}}
  if(!held)return result('Open right fingers, then pinch an object');
  const o=api.get(held.id);if(!o){cancel();return result('Released');}
  if(gap&&!held.locked){held.offset=o.position.map((v,i)=>v-hit.point[i]);held.start=o.position.slice();held.anchor=hit.point.slice();}
  if(leftPrev&&left&&dist(left.wrist,leftPrev.wrist)>.25){held.mode=null;held.base=null;candidate=null;}
  leftPrev=left||null;
  // A second hand is a clutch: once present, translation remains locked until release.
  if(left)held.locked=true;
  if(!held.locked){
   const target=hit.point.map((v,i)=>{if(axis!=='free'&&axis!==['x','y','z'][i])return held.start[i];return held.start[i]+(v-held.anchor[i])*gain;});
   o.position=o.position.map((v,i)=>Math.abs(target[i]-v)<.008?v:mix(v,target[i],alpha));
   return result('Right grab · moving');
  }
  const pose=!left?null:left.fist?'rotate':left.zoomPose?'scale':null;
  if(pose!==candidate){candidate=pose;candidateAt=now;}
  // Freeze immediately on pose ambiguity; rebase when the next pose is stable.
  if(pose!==held.mode){
   held.mode=null;held.base=null;
   if(pose&&now-candidateAt>=120){
    held.mode=pose;held.base=pose==='rotate'?{x:left.center.x,y:left.center.y,rx:o.rotation[0],ry:o.rotation[1],rz:o.rotation[2],roll:left.roll??0,fr:left.roll??0,fx:left.center.x,fy:left.center.y}:{aperture:left.pinch,filtered:left.pinch,scale:o.scale};
   }
   return result('Position locked · '+(pose?'hold left pose':'show left hand'));
  }
  if(!pose||!held.base)return result('Position locked · release right pinch to move again');
  const b=held.base;
  if(pose==='scale'){
   b.filtered=mix(b.filtered,left.pinch,alpha);
   const delta=b.filtered-b.aperture;
   const effective=Math.sign(delta)*Math.max(0,Math.abs(delta)-.035);
   o.scale=clamp(b.scale*Math.exp(1.65*effective*gain),.35,2.5);
   return result('LOCKED · left finger zoom');
  }
  b.fx=mix(b.fx,left.center.x,alpha);b.fy=mix(b.fy,left.center.y,alpha);
  const dead=v=>Math.sign(v)*Math.max(0,Math.abs(v)-.008);
  b.fr+=angleDelta(left.roll??0,b.fr)*alpha; if(axis==='free'||axis==='x')o.rotation[0]=b.rx+dead(b.fy-b.y)*5*gain;
  if(axis==='free'||axis==='y')o.rotation[1]=b.ry+dead(b.fx-b.x)*5*gain;
  if(axis==='free'||axis==='z')o.rotation[2]=b.rz+dead(angleDelta(b.fr,b.roll))*gain;
  return result('LOCKED · left fist rotation');
 }
 return {step,cancel,reset};
}
