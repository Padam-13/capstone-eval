import {graphics} from './graphics.js';
import {projectionObjects,projectionStatus} from './projection.js';
import {MAX_FRAME_BYTES,MAX_QUEUED_BYTES,frameDue,streamURL} from './streamProtocol.js';
import {createVideoSender} from './projectionVideo.js';
export function createProjectionProducer(onStatus=()=>{}){
 let ws,timer,closed=false,count=0,jpegCount=0,peers=[],width=960,height=720,g=null,host=null,last=-Infinity,busy=false,epoch=0,lastStatus=null,lastKey='',lastCapture=-Infinity,dirty=true,frames=0,clock=performance.now(),lastUi='',receiver=null;
 const canvas=document.createElement('canvas');
 function send(data){if(ws?.readyState===1)ws.send(JSON.stringify(data));}
 let video=createVideoSender(canvas,(peer,kind,value)=>send({type:'signal',peer,kind,value}));
 function ui(message){if(message!==lastUi){lastUi=message;onStatus(message);}}
 function report(message){if(message===lastStatus)return;lastStatus=message;send({type:'status',message});if(message)ui(message);}
 function release(){epoch++;busy=false;video.dispose();video=createVideoSender(canvas,(peer,kind,value)=>send({type:'signal',peer,kind,value}));g?.dispose();g=null;host?.remove();host=null;lastKey='';dirty=true;lastCapture=-Infinity;}
 function connect(){if(closed)return;ws=new WebSocket(streamURL('producer'));ws.onopen=()=>{lastStatus=null;report('Waiting for iPad projection viewer');};ws.onmessage=e=>{try{const d=JSON.parse(e.data);if(d.type==='signal'){video.receive(d);return;}if(d.type==='viewer-fps'){receiver={fps:d.fps,transport:d.transport,at:performance.now()};return;}if(d.type!=='demand')return;const changed=count!==d.count||width!==d.width||height!==d.height||jpegCount!==d.jpegCount||JSON.stringify(peers)!==JSON.stringify(d.peers||[]);count=d.count;jpegCount=d.jpegCount??count;peers=d.peers||[];width=d.width;height=d.height;if(!count){release();report('Waiting for iPad projection viewer');}else if(changed){dirty=true;if(g)video.sync(peers);if(lastStatus===null||lastStatus==='Waiting for iPad projection viewer')report('Preparing rendered projection…');}}catch{}};ws.onclose=e=>{count=0;peers=[];receiver=null;release();if(!closed&&e.reason!=='Replaced by active Studio'){ui('Projection stream reconnecting');timer=setTimeout(connect,1200);}else if(!closed)ui('Another Studio tab is streaming. Close it and reload this tab.');};ws.onerror=()=>{};}
 connect();
 return {tick(t,objects,cal,selected){
  if(!count||!frameDue(t,last)||ws?.readyState!==1)return;last=t;
  try{
   if(!g){host=document.createElement('div');Object.assign(host.style,{position:'fixed',left:'-10000px',top:'0',width:width+'px',height:height+'px',pointerEvents:'none'});document.body.append(host);g=graphics(host,true,()=>{dirty=true;},{stream:true});}
   const visible=projectionObjects(objects,selected,cal.focus),key=JSON.stringify([width,height,visible,cal,selected]);
   if(!dirty&&key===lastKey&&t-lastCapture<1000)return;
   if(!peers.length&&(busy||ws.bufferedAmount>=MAX_QUEUED_BYTES))return;
   dirty=false;lastKey=key;host.style.width=width+'px';host.style.height=height+'px';
   if(g.contextLost())throw Error('MacBook projection graphics context lost');
   g.draw(visible,cal,selected);const status=projectionStatus(visible,g.assetStatus,true);report(status);
   if(status){dirty=true;return;}
   g.capture(canvas);lastCapture=t;video.sync(peers);frames++;
   if(t-clock>=1000){const measured=receiver&&performance.now()-receiver.at<5000?receiver:null;ui((measured?.transport==='video'?'Live video':peers.length>0&&jpegCount===0?'Live video':'Low-latency stream')+' · '+Math.round(frames*1000/(t-clock))+' FPS rendered'+(measured?' · '+measured.fps+' FPS displayed':''));frames=0;clock=t;}
   if(!jpegCount||busy||ws.bufferedAmount>=MAX_QUEUED_BYTES)return;
   busy=true;const generation=epoch,socket=ws;canvas.toBlob(blob=>{if(generation!==epoch)return;busy=false;if(!closed&&socket===ws&&socket.readyState===1&&blob&&blob.size<=MAX_FRAME_BYTES&&socket.bufferedAmount<MAX_QUEUED_BYTES)socket.send(blob);},'image/jpeg',.72);
  }catch(e){report('MacBook projection error: '+(e.message||e));release();last=t+1000;}
 },dispose(){closed=true;clearTimeout(timer);ws?.close();release();}};
}
