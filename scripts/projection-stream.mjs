import {WebSocketServer,WebSocket} from 'ws';
import {randomUUID} from 'node:crypto';
import {STREAM_PATH,MAX_FRAME_BYTES,streamSize,isJpeg,canRelayFrame} from '../src/streamProtocol.js';
export function attachProjectionStream(httpServer,isLocal){
 const wss=new WebSocketServer({noServer:true,maxPayload:MAX_FRAME_BYTES,perMessageDeflate:false}),viewers=new Map();let producer=null,currentStatus='Waiting for the MacBook Studio…';
 const send=(ws,data)=>{if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify(data));};
 const status=message=>{currentStatus=message;for(const ws of viewers.keys())send(ws,{type:'status',message});};
 function demand(){const all=[...viewers.values()],size=all.at(-1)?.size||streamSize(960,720);send(producer,{type:'demand',count:all.length,jpegCount:all.filter(v=>!v.video).length,peers:all.filter(v=>v.rtc).map(v=>v.id),...size});}
 function upgrade(req,socket,head){const url=new URL(req.url||'/','http://localhost');if(url.pathname!==STREAM_PATH)return;const role=url.searchParams.get('role');if(!['producer','viewer'].includes(role)||(role==='producer'&&!isLocal(req))){socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');return;}wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,role));}
 httpServer.on('upgrade',upgrade);
 wss.on('connection',(ws,role)=>{
  ws.on('error',()=>{});
  if(role==='producer'){
   if(producer&&producer!==ws)producer.close(1000,'Replaced by active Studio');producer=ws;
   for(const [viewer,v] of viewers){v.video=false;v.inFlight=false;send(viewer,{type:'rtc-reset'});}
   status('MacBook connected · preparing projection…');demand();
   ws.on('message',(data,binary)=>{if(ws!==producer)return;
    if(binary){if(!isJpeg(data))return;for(const [viewer,v] of viewers){if(viewer.readyState!==WebSocket.OPEN||!canRelayFrame(v,viewer.bufferedAmount))continue;v.inFlight=true;viewer.send(data,{binary:true},err=>{if(err)v.inFlight=false;});}return;}
    try{const m=JSON.parse(data.toString());if(m.type==='status'&&typeof m.message==='string')status(m.message.slice(0,500));else if(m.type==='signal'&&['offer','candidate','unavailable'].includes(m.kind)){for(const [viewer,v] of viewers)if(v.id===m.peer&&v.rtc){send(viewer,{type:'signal',kind:m.kind,value:m.value});break;}}}catch{}
   });
   ws.on('close',()=>{if(producer===ws){producer=null;for(const [viewer,v] of viewers){v.video=false;v.inFlight=false;send(viewer,{type:'rtc-reset'});}status('Waiting for the MacBook Studio…');}});
  }else{
   const v={id:randomUUID(),size:streamSize(960,720),rtc:false,video:false,inFlight:false};viewers.set(ws,v);send(ws,{type:'status',message:currentStatus});demand();
   ws.on('message',(data,binary)=>{if(binary)return;try{const m=JSON.parse(data.toString());
    if(m.type==='viewport'){v.size=streamSize(m.width,m.height);v.rtc=m.rtc===true;demand();}
    else if(m.type==='frame-ack'){v.inFlight=false;}
    else if(m.type==='viewer-fps'&&Number.isFinite(m.fps)&&m.fps>=0&&m.fps<=120&&['video','jpeg'].includes(m.transport))send(producer,{type:'viewer-fps',fps:Math.round(m.fps),transport:m.transport});
    else if(m.type==='video-ready'&&v.rtc){v.video=true;v.inFlight=false;demand();}
    else if(m.type==='video-fallback'){v.rtc=false;v.video=false;v.inFlight=false;demand();}
    else if(m.type==='signal'&&v.rtc&&['answer','candidate'].includes(m.kind))send(producer,{type:'signal',peer:v.id,kind:m.kind,value:m.value});
   }catch{}});
   ws.on('close',()=>{viewers.delete(ws);demand();});
  }
 });
 httpServer.on('close',()=>{httpServer.off('upgrade',upgrade);for(const ws of wss.clients)ws.terminate();wss.close();});
}
