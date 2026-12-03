// Inverted pyramid: the narrow opening rests on the display.
export const calibrationVersion=2;
export const defaultCal={version:calibrationVersion,size:1,spacing:.85,mirror:false,flip:false,focus:false,frame:false};
export function readCalibration(saved={}){const c={...defaultCal,...saved,version:calibrationVersion};if(saved.version!==calibrationVersion){c.flip=false;c.mirror=false;}return c;}
export function viewRoll(i,flip=false){return i*Math.PI/2+(flip?Math.PI:0);}
export function projectionObjects(objects,selected,focus){if(!focus)return objects;const chosen=objects.filter(o=>o.id===selected);return chosen.length?chosen:objects;}
export function assetPath(id){if(typeof id!=='string'||!/^[0-9a-f-]{36}\.(glb|gltf)$/.test(id))throw Error('Invalid local model ID');return '/assets-local/'+id;}
export function projectionStatus(objects,statusFor,received=true){if(!received)return 'Waiting for the MacBook Studio…';if(!objects.length)return 'Scene is empty. Open a model on the MacBook.';const assets=objects.filter(o=>o.asset);const error=assets.find(o=>String(statusFor(o.id)).startsWith('Error:'));if(error)return error.name+': '+statusFor(error.id);const pending=assets.filter(o=>statusFor(o.id)!=='ready');return pending.length?'Loading '+pending.map(o=>o.name).join(', ')+'…':'';}
