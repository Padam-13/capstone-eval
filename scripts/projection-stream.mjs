import {WebSocketServer,WebSocket} from 'ws';
import {STREAM_PATH,MAX_FRAME_BYTES,streamSize,isJpeg} from '../src/streamProtocol.js';
export function attachProjectionStream(httpServer,isLocal){
 const wss=new WebSocketServer({noServer:true,maxPayload:MAX_FRAME_BYTES}),viewers=new Map();let producer=null;
 const send=(ws,data)=>{if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify(data));};
 const status=message=>{for(const ws of viewers.keys())send(ws,{type:'status',message});};
 function demand(){const size=[...viewers.values()].at(-1)||streamSize(960,720);send(producer,{type:'demand',count:viewers.size,...size});}
 function upgrade(req,socket,head){const url=new URL(req.url||'/','http://localhost');if(url.pathname!==STREAM_PATH)return;const role=url.searchParams.get('role');if(!['producer','viewer'].includes(role)||(role==='producer'&&!isLocal(req))){socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');return;}wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,role));}
 httpServer.on('upgrade',upgrade);
 wss.on('connection',(ws,role)=>{if(role==='producer'){if(producer&&producer!==ws)producer.close(1000,'Replaced by active Studio');producer=ws;status('MacBook connected · preparing projection…');demand();ws.on('message',(data,binary)=>{if(ws!==producer)return;if(binary){if(!isJpeg(data))return;for(const viewer of viewers.keys())if(viewer.readyState===WebSocket.OPEN&&viewer.bufferedAmount<MAX_FRAME_BYTES)viewer.send(data,{binary:true});}else{try{const m=JSON.parse(data.toString());if(m.type==='status'&&typeof m.message==='string')status(m.message.slice(0,500));}catch{}}});ws.on('close',()=>{if(producer===ws){producer=null;status('Waiting for the MacBook Studio…');}});}
 else{viewers.set(ws,streamSize(960,720));send(ws,{type:'status',message:producer?'Preparing projection…':'Waiting for the MacBook Studio…'});demand();ws.on('message',(data,binary)=>{if(binary)return;try{const m=JSON.parse(data.toString());if(m.type==='viewport'){viewers.set(ws,streamSize(m.width,m.height));demand();}}catch{}});ws.on('close',()=>{viewers.delete(ws);demand();});}ws.on('error',()=>{});});
 httpServer.on('close',()=>{httpServer.off('upgrade',upgrade);for(const ws of wss.clients)ws.terminate();wss.close();});
}
