// Default: inverted four-face pyramid, narrow opening on the tablet.
export const calibrationVersion=4;
export const defaultCal={version:calibrationVersion,mode:'pyramid',size:1,spacing:1,pyramidWidth:.94,mirror:false,flip:false,focus:true,frame:true,singleSize:1,singleWidth:.88,singleHeight:.64,singleOffset:0,singleFlip:false,singleMirror:false,recenter:0};
export function readCalibration(saved={}){const c={...defaultCal,...saved,version:calibrationVersion};if(saved.version!==calibrationVersion){c.mode='pyramid';c.focus=true;c.frame=true;c.spacing=1;c.pyramidWidth=.94;c.flip=false;c.mirror=false;c.singleFlip=false;c.singleMirror=false;}if(!['single','pyramid','presentation'].includes(c.mode))c.mode='pyramid';return c;}
const bounded=(v,fallback,min,max)=>Number.isFinite(v)?Math.max(min,Math.min(max,v)):fallback;
// Pixel rectangle measured from the top of the screen. Defaults approximate a 20 x 10 cm optical footprint on a landscape 11-inch tablet.
export function singleViewport(w,h,cal={}){const full=cal.mode==='presentation',width=Math.max(1,Math.round(w*(full?1:bounded(cal.singleWidth,.88,.5,1)))),height=Math.max(1,Math.round(h*(full?1:bounded(cal.singleHeight,.64,.35,1)))),offset=full?0:bounded(cal.singleOffset,0,-.3,.3);return {x:Math.max(0,Math.round((w-width)/2)),y:Math.max(0,Math.min(h-height,Math.round((h-height)/2+offset*h))),w:width,h:height};}
// A horizontal screen reflected in a 45-degree pane whose upper edge faces the viewer needs a vertical reversal. Horizontal reversal is independent.
export function singleOrientation(cal={}){if(cal.mode==='presentation')return {roll:0,mirrorX:false};const reverseY=!cal.singleFlip,reverseX=!!cal.singleMirror;return {roll:reverseY?Math.PI:0,mirrorX:reverseX!==reverseY};}
export function singleFrameHalf(size,aspect){return Math.max(.15,size.y/2,size.x/(2*aspect),size.z/(2*aspect))*1.12;}
export function singleZoom(cal={}){return bounded(cal.singleSize,1,.4,2.5);}

// Four non-overlapping square viewports contained in the square optical footprint.
// spacing >= 1 keeps neighboring squares out of each other's face.
export function pyramidViewports(w,h,cal={}){const footprint=Math.min(w,h)*bounded(cal.pyramidWidth,.94,.5,1),spacing=bounded(cal.spacing,1,1,1.3),side=Math.max(1,Math.floor(footprint/(2*spacing+1))),offset=side*spacing;return Array.from({length:4},(_,i)=>{const a=i*Math.PI/2;return {x:Math.round(w/2+Math.sin(a)*offset-side/2),y:Math.round(h/2+Math.cos(a)*offset-side/2),w:side,h:side};});}
export function pyramidFrameHalf(size){return Math.max(.15,Math.hypot(size.x,size.y,size.z)/2)*1.08;}
export function viewRoll(i,flip=false){return i*Math.PI/2+(flip?Math.PI:0);}
export function projectionObjects(objects,selected,focus){if(!focus)return objects;const chosen=objects.filter(o=>o.id===selected);return chosen.length?chosen:objects;}
export function assetPath(id){if(typeof id!=='string'||!/^[0-9a-f-]{36}\.(glb|gltf)$/.test(id))throw Error('Invalid local model ID');return '/assets-local/'+id;}
export function projectionStatus(objects,statusFor,received=true){if(!received)return 'Waiting for the MacBook Studio…';if(!objects.length)return 'Scene is empty. Open a model on the MacBook.';const assets=objects.filter(o=>o.asset);const error=assets.find(o=>String(statusFor(o.id)).startsWith('Error:'));if(error)return error.name+': '+statusFor(error.id);const pending=assets.filter(o=>statusFor(o.id)!=='ready');return pending.length?'Loading '+pending.map(o=>o.name).join(', ')+'…':'';}
