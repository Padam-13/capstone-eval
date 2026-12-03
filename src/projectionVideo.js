// LAN-only WebRTC. No external STUN/TURN service or microphone/camera track.
export function createVideoSender(canvas,signal){
 const peers=new Map();let stream=null,closed=false;
 function remove(id){const p=peers.get(id);if(p){peers.delete(id);p.pc.close();}}
 function stop(){for(const id of peers.keys())remove(id);stream?.getTracks().forEach(t=>t.stop());stream=null;}
 async function add(id){
  if(closed||peers.has(id))return;
  let p;
  try{
   if(typeof RTCPeerConnection==='undefined'||typeof canvas.captureStream!=='function')throw Error('Video capture unavailable');
   stream ||= canvas.captureStream(30);const track=stream.getVideoTracks()[0];if(!track)throw Error('No canvas video track');
   const pc=new RTCPeerConnection({iceServers:[]});p={pc,candidates:[]};peers.set(id,p);
   const sender=pc.addTrack(track,stream);try{const params=sender.getParameters();if(params.encodings?.length){params.encodings[0].maxBitrate=2500000;params.encodings[0].maxFramerate=30;await sender.setParameters(params);}}catch{}
   pc.onicecandidate=e=>{if(e.candidate&&peers.get(id)===p)signal(id,'candidate',e.candidate.toJSON());};
   pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed'&&peers.get(id)===p){signal(id,'unavailable');remove(id);}};
   await pc.setLocalDescription(await pc.createOffer());if(peers.get(id)===p)signal(id,'offer',pc.localDescription.toJSON());
  }catch{if(!p||peers.get(id)===p){signal(id,'unavailable');remove(id);}}
 }
 return {sync(ids){const wanted=new Set(ids);for(const id of peers.keys())if(!wanted.has(id))remove(id);if(!wanted.size){stop();return;}for(const id of wanted)add(id);},async receive(m){const p=peers.get(m.peer);if(!p)return;try{if(m.kind==='answer'){await p.pc.setRemoteDescription(m.value);for(const c of p.candidates.splice(0))await p.pc.addIceCandidate(c);}else if(m.kind==='candidate'){if(p.pc.remoteDescription)await p.pc.addIceCandidate(m.value);else p.candidates.push(m.value);}}catch{if(peers.get(m.peer)===p){signal(m.peer,'unavailable');remove(m.peer);}}},dispose(){closed=true;stop();}};
}
