import React,{useEffect,useRef,useState} from 'react';
import {streamURL} from './streamProtocol.js';
export default function StreamProjection(){
 const useVideo=new URLSearchParams(location.search).get('transport')==='video';
 const canvas=useRef(null),video=useRef(null);const [notice,setNotice]=useState('Connecting to MacBook projection…'),[videoActive,setVideoActive]=useState(false);
 useEffect(()=>{
  let ws,timer,closed=false,pc=null,candidates=[],offerTimer=null,watchdog=null,frameCallback=null,videoReady=false,rtcAllowed=false,lastVideoFrame=0,hasFrame=false,status='Connecting to MacBook projection…',pending=null,generation=0,displayed=0,displayClock=performance.now(),statsTimer=null;
  const forceJpeg=!useVideo;
  function send(data){if(ws?.readyState===1)ws.send(JSON.stringify(data));}
  function update(){setNotice(status||(!hasFrame&&!videoReady?'Waiting for first rendered frame…':''));}
  function viewport(){send({type:'viewport',width:innerWidth,height:innerHeight,rtc:rtcAllowed});}
  function stopVideo(){clearTimeout(offerTimer);clearInterval(watchdog);offerTimer=watchdog=null;const el=video.current;if(frameCallback!=null)el?.cancelVideoFrameCallback?.(frameCallback);frameCallback=null;pc?.close();pc=null;candidates=[];videoReady=false;setVideoActive(false);if(el){el.onloadeddata=null;el.onplaying=null;el.pause();el.srcObject=null;}}
  function fallback(){rtcAllowed=false;stopVideo();send({type:'video-fallback'});update();}
  function arm(){clearTimeout(offerTimer);if(rtcAllowed)offerTimer=setTimeout(fallback,6500);}
  function ready(){if(!pc||!rtcAllowed)return;lastVideoFrame=performance.now();if(videoReady)return;videoReady=true;clearTimeout(offerTimer);setVideoActive(true);send({type:'video-ready'});update();}
  function monitor(){const el=video.current;if(!el||!pc)return;if(typeof el.requestVideoFrameCallback==='function'){const next=()=>{if(!pc)return;displayed++;ready();frameCallback=el.requestVideoFrameCallback(next);};frameCallback=el.requestVideoFrameCallback(next);}else{el.onloadeddata=()=>{if(el.videoWidth)ready();};el.onplaying=()=>{if(el.videoWidth)ready();};if(el.readyState>=2&&el.videoWidth)ready();}let previousTime=-1;watchdog=setInterval(()=>{if(!pc||document.hidden||!videoReady)return;if(typeof el.requestVideoFrameCallback!=='function'&&el.currentTime!==previousTime){previousTime=el.currentTime;lastVideoFrame=performance.now();}if(performance.now()-lastVideoFrame>5500&&!status)fallback();},1500);}
  async function signal(m){
   if(!rtcAllowed)return;if(m.kind==='unavailable'){fallback();return;}
   try{if(m.kind==='offer'){
    const queued=candidates;stopVideo();candidates=queued;arm();
    const connection=new RTCPeerConnection({iceServers:[]});pc=connection;
    connection.onicecandidate=e=>{if(e.candidate&&pc===connection)send({type:'signal',kind:'candidate',value:e.candidate.toJSON()});};
    connection.onconnectionstatechange=()=>{if(pc===connection&&connection.connectionState==='failed')fallback();};
    connection.ontrack=e=>{if(pc!==connection||!video.current)return;const el=video.current;el.srcObject=e.streams[0]||new MediaStream([e.track]);monitor();el.play().catch(()=>{if(pc===connection)fallback();});};
    await connection.setRemoteDescription(m.value);if(pc!==connection)return;for(const c of candidates.splice(0))await connection.addIceCandidate(c);
    await connection.setLocalDescription(await connection.createAnswer());if(pc===connection)send({type:'signal',kind:'answer',value:connection.localDescription.toJSON()});
   }else if(m.kind==='candidate'){if(pc?.remoteDescription)await pc.addIceCandidate(m.value);else candidates.push(m.value);}}catch{fallback();}
  }
  function clearFrame(){generation++;if(pending){URL.revokeObjectURL(pending);pending=null;}hasFrame=false;const c=canvas.current;c?.getContext('2d')?.clearRect(0,0,c.width,c.height);}
  function decode(blob,socket){if(pending||videoReady){send({type:'frame-ack'});return;}const url=URL.createObjectURL(blob),image=new Image(),gen=generation;pending=url;
   function done(){URL.revokeObjectURL(url);if(pending===url)pending=null;if(socket===ws&&socket.readyState===1)socket.send(JSON.stringify({type:'frame-ack'}));}
   image.onload=()=>{requestAnimationFrame(()=>{if(gen===generation&&!closed&&!videoReady&&canvas.current){const c=canvas.current;if(c.width!==image.naturalWidth||c.height!==image.naturalHeight){c.width=image.naturalWidth;c.height=image.naturalHeight;}c.getContext('2d').drawImage(image,0,0);displayed++;hasFrame=true;update();}done();});};
   image.onerror=done;image.src=url;
  }
  function connect(){if(closed)return;const socket=new WebSocket(streamURL('viewer'));ws=socket;socket.binaryType='blob';socket.onopen=()=>{rtcAllowed=!forceJpeg&&typeof RTCPeerConnection!=='undefined';status='Waiting for the MacBook Studio…';update();viewport();arm();};
   socket.onmessage=e=>{if(socket!==ws)return;if(typeof e.data!=='string'){decode(e.data,socket);return;}try{const m=JSON.parse(e.data);if(m.type==='status'){status=m.message||'';update();}else if(m.type==='signal')signal(m);else if(m.type==='rtc-reset'){stopVideo();if(rtcAllowed)arm();}}catch{}};
   socket.onclose=()=>{if(socket!==ws)return;stopVideo();clearFrame();if(!closed){status='Reconnecting · keep HoloDesk open on the MacBook';update();timer=setTimeout(connect,1000);}};socket.onerror=()=>{};
  }
  connect();window.addEventListener('resize',viewport);statsTimer=setInterval(()=>{const now=performance.now();if(!videoReady||typeof video.current?.requestVideoFrameCallback==='function')send({type:'viewer-fps',fps:Math.min(120,Math.round(displayed*1000/Math.max(1,now-displayClock))),transport:videoReady?'video':'jpeg'});displayed=0;displayClock=now;},2000);
  return()=>{closed=true;clearTimeout(timer);clearInterval(statsTimer);window.removeEventListener('resize',viewport);stopVideo();ws?.close();clearFrame();};
 },[]);
 return <div className="projection"><canvas className="streamCanvas" ref={canvas}/>{useVideo&&<video className="streamVideo" style={{opacity:videoActive?1:0,visibility:videoActive?'visible':'hidden',pointerEvents:'none'}} ref={video} muted autoPlay playsInline controls={false} disablePictureInPicture/>}{notice&&<div className="projectionNotice" role="status"><span>{notice}</span><button onClick={()=>location.reload()}>Reload</button></div>}</div>;
}
