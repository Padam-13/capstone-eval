import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';
import {WebSocketServer,WebSocket} from 'ws';
export default defineConfig({plugins:[react(),{name:'holodesk-sync',configureServer(server){
 const wss=new WebSocketServer({noServer:true,maxPayload:65536});let latest=null;
 server.httpServer.on('upgrade',(req,socket,head)=>{if(req.url?.split('?')[0]==='/scene-sync')wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws));});
 wss.on('connection',ws=>{if(latest)ws.send(latest);ws.on('message',raw=>{try{const data=JSON.parse(raw.toString());if(data.type!=='scene'||!Array.isArray(data.objects)||data.objects.length>64)return;latest=JSON.stringify(data);for(const peer of wss.clients)if(peer!==ws&&peer.readyState===WebSocket.OPEN&&peer.bufferedAmount<65536)peer.send(latest);}catch{}});});
 server.httpServer.on('close',()=>{for(const ws of wss.clients)ws.terminate();wss.close();});
 }}],server:{host:'0.0.0.0',port:5173,strictPort:true}});