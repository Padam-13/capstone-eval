import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';
import {WebSocketServer,WebSocket} from 'ws';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {resolve} from 'node:path';
const loopback=req=>['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
const dir=resolve('.holodesk-assets');
export default defineConfig({plugins:[react(),{name:'holodesk-sync',configureServer(server){
 const wss=new WebSocketServer({noServer:true,maxPayload:262144});let latest=null;
 server.httpServer.on('upgrade',(req,socket,head)=>{if(req.url?.split('?')[0]==='/scene-sync')wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws));});
 wss.on('connection',ws=>{if(latest)ws.send(latest);ws.on('message',raw=>{try{const data=JSON.parse(raw.toString());if(data.type==='ping'){ws.send(JSON.stringify({type:'pong',t:data.t}));return;}if(data.type==='ack'){for(const peer of wss.clients)if(peer!==ws&&peer.readyState===WebSocket.OPEN)peer.send(JSON.stringify(data));return;}if(data.type!=='scene'||!Array.isArray(data.objects)||data.objects.length>64)return;latest=JSON.stringify(data);for(const peer of wss.clients)if(peer!==ws&&peer.readyState===WebSocket.OPEN&&peer.bufferedAmount<262144)peer.send(latest);}catch{}});});
 server.httpServer.on('close',()=>{for(const ws of wss.clients)ws.terminate();wss.close();});
 server.middlewares.use(async(req,res,next)=>{const path=req.url?.split('?')[0];const json=(status,value)=>{res.statusCode=status;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(value));};
 if(path?.startsWith('/api/whisper/')&&!loopback(req))return json(403,{error:'Local Studio only'});
 if(path==='/api/model'&&req.method==='POST'){if(!loopback(req))return json(403,{error:'Local Studio only'});try{const chunks=[];let length=0;for await(const chunk of req){length+=chunk.length;if(length>16*1024*1024){json(413,{error:'Model exceeds 16 MB'});return;}chunks.push(chunk);}const data=Buffer.concat(chunks),ext=req.headers['x-model-format'];let doc;if(ext==='glb'){if(data.length<20||data.toString('ascii',0,4)!=='glTF'||data.readUInt32LE(4)!==2||data.readUInt32LE(8)!==data.length||data.readUInt32LE(16)!==0x4e4f534a)return json(400,{error:'Invalid GLB'});doc=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));}else if(ext==='gltf')doc=JSON.parse(data.toString('utf8'));else return json(400,{error:'Use GLB or embedded GLTF'});if(doc.asset?.version!=='2.0'||[...(doc.buffers||[]),...(doc.images||[])].some(x=>x.uri&&!x.uri.startsWith('data:')))return json(400,{error:'Only self-contained glTF 2.0 supported'});await mkdir(dir,{recursive:true});const id=randomUUID()+'.'+ext;await writeFile(resolve(dir,id),data);return json(200,{id});}catch(e){return json(400,{error:'Invalid or unreadable model'});}}
 if(path?.startsWith('/assets-local/')){const id=path.slice(14);if(!/^[0-9a-f-]{36}\.(glb|gltf)$/.test(id))return json(404,{error:'Not found'});try{const data=await readFile(resolve(dir,id));res.setHeader('Content-Type',id.endsWith('.glb')?'model/gltf-binary':'model/gltf+json');res.end(data);}catch{return json(404,{error:'Not found'});}return;}
 next();});
 }}],server:{proxy:{'/api/whisper':{target:'http://127.0.0.1:8765',rewrite:p=>p.replace(/^\/api\/whisper/,'')}},host:'0.0.0.0',port:5173,strictPort:true}});
