import {graphics} from './graphics.js';
import {projectionObjects,projectionStatus} from './projection.js';
import {FRAME_INTERVAL,MAX_FRAME_BYTES,streamURL} from './streamProtocol.js';
// Only the MacBook renders geometry. The iPad receives complete calibrated JPEG frames.
export function createProjectionProducer(onStatus=()=>{}){
 let ws,timer,closed=false,count=0,width=960,height=720,g=null,host=null,last=0,busy=false,epoch=0,lastStatus=null;
 const canvas=document.createElement('canvas');
 function report(message){if(message===lastStatus)return;lastStatus=message;onStatus(message||'Streaming rendered projection');if(ws?.readyState===1)ws.send(JSON.stringify({type:'status',message}));}
 function release(){epoch++;busy=false;g?.dispose();g=null;host?.remove();host=null;}
 function connect(){if(closed)return;ws=new WebSocket(streamURL('producer'));ws.onopen=()=>{lastStatus=null;report('Waiting for iPad projection viewer');};ws.onmessage=e=>{try{const d=JSON.parse(e.data);if(d.type!=='demand')return;count=d.count;width=d.width;height=d.height;if(!count){release();report('Waiting for iPad projection viewer');}else{lastStatus=null;report('Preparing rendered projection…');}}catch{}};ws.onclose=()=>{count=0;release();if(!closed){onStatus('Projection stream reconnecting');timer=setTimeout(connect,1200);}};ws.onerror=()=>{};}
 connect();
 return {tick(t,objects,cal,selected){if(!count||busy||t-last<FRAME_INTERVAL||ws?.readyState!==1||ws.bufferedAmount>MAX_FRAME_BYTES)return;last=t;try{if(!g){host=document.createElement('div');Object.assign(host.style,{position:'fixed',left:'-10000px',top:'0',width:width+'px',height:height+'px',pointerEvents:'none'});document.body.append(host);g=graphics(host,true,()=>{}, {stream:true});}host.style.width=width+'px';host.style.height=height+'px';const visible=projectionObjects(objects,selected,cal.focus);if(g.contextLost())throw Error('MacBook projection graphics context lost');g.draw(visible,cal,selected);const status=projectionStatus(visible,g.assetStatus,true);report(status);if(status)return;g.capture(canvas);busy=true;const generation=epoch,socket=ws;canvas.toBlob(blob=>{if(generation!==epoch)return;busy=false;if(!closed&&socket===ws&&socket.readyState===1&&blob&&blob.size<=MAX_FRAME_BYTES&&socket.bufferedAmount<MAX_FRAME_BYTES)socket.send(blob);},'image/jpeg',.82);}catch(e){report('MacBook projection error: '+(e.message||e));release();last=t+1000;}},dispose(){closed=true;clearTimeout(timer);ws?.close();release();}};
}
