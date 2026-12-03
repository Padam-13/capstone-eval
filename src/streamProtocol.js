export const STREAM_PATH='/projection-stream';
export const TARGET_FPS=30;
export const FRAME_INTERVAL=1000/TARGET_FPS;
export const MAX_FRAME_BYTES=2*1024*1024;
export const MAX_QUEUED_BYTES=256*1024;
export function streamSize(width,height){const w=Number(width),h=Number(height);if(!Number.isFinite(w)||!Number.isFinite(h)||w<1||h<1)return {width:960,height:720};const aspect=Math.max(.5,Math.min(2.5,w/h));return aspect>=1?{width:960,height:Math.round(960/aspect)}:{width:Math.round(960*aspect),height:960};}
export function isJpeg(data){return data?.length>=4&&data.length<=MAX_FRAME_BYTES&&data[0]===255&&data[1]===216&&data[data.length-2]===255&&data[data.length-1]===217;}
export function streamURL(role){return (location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+STREAM_PATH+'?role='+role;}
export function canRelayFrame(viewer,bufferedAmount){return !viewer.video&&!viewer.inFlight&&bufferedAmount<MAX_QUEUED_BYTES;}
export function frameDue(now,last){return now-last>=FRAME_INTERVAL-2;}
