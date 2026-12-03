import {curatedLimit} from '../src/library.js';
export function validateLibraryGLB(data){
 if(data.length>curatedLimit)throw Error('Model exceeds 48 MB');
 if(data.length<20||data.toString('ascii',0,4)!=='glTF'||data.readUInt32LE(4)!==2||data.readUInt32LE(8)!==data.length||data.readUInt32LE(16)!==0x4e4f534a)throw Error('Choose the extracted GLB file, not a ZIP archive');
 const size=data.readUInt32LE(12);if(size<4||size%4||20+size>data.length)throw Error('Invalid GLB JSON chunk');
 const doc=JSON.parse(data.toString('utf8',20,20+size));
 if(doc.asset?.version!=='2.0'||!doc.meshes?.length||!doc.scenes?.length)throw Error('A glTF 2.0 scene with meshes is required');
 if([...(doc.buffers||[]),...(doc.images||[])].some(x=>x.uri&&!x.uri.startsWith('data:')))throw Error('Use a self-contained GLB with embedded textures');
 if((doc.extensionsRequired||[]).some(x=>['KHR_draco_mesh_compression','EXT_meshopt_compression','KHR_texture_basisu'].includes(x)))throw Error('Export an uncompressed GLB from Blender; compressed decoders are not configured');
 let offset=20+size,bin=0;while(offset<data.length){if(offset+8>data.length)throw Error('Truncated GLB chunk');const n=data.readUInt32LE(offset),kind=data.readUInt32LE(offset+4);if(n%4||offset+8+n>data.length)throw Error('Invalid GLB chunk');if(kind===0x004e4942)bin=n;offset+=8+n;}
 if(doc.buffers?.some((b,i)=>!b.uri&&(i!==0||b.byteLength>bin)))throw Error('Missing embedded geometry buffer');
 return doc;
}
