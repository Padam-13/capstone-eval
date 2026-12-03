import {mkdir,writeFile} from 'node:fs/promises';
import {sampleAssets} from '../src/scene.js';
await mkdir('.holodesk-assets',{recursive:true});
let failures=0;
for(const a of Object.values(sampleAssets)){
 try{const url='https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/'+a.source+'/glTF-Binary/'+a.source+'.glb';const r=await fetch(url,{signal:AbortSignal.timeout(120000)});if(!r.ok)throw Error('HTTP '+r.status);const chunks=[];let length=0;for await(const chunk of r.body){length+=chunk.length;if(length>16*1024*1024)throw Error('Model exceeds 16 MB');chunks.push(chunk);}const b=Buffer.concat(chunks);if(b.length<20||b.toString('ascii',0,4)!=='glTF'||b.readUInt32LE(4)!==2||b.readUInt32LE(8)!==b.length)throw Error('Invalid GLB');await writeFile('.holodesk-assets/'+a.id,b);console.log('Installed '+a.name);}catch(e){failures++;console.error(a.name+': '+e.message);}
}
if(failures)process.exitCode=1;
