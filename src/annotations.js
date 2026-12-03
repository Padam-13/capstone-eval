// Names are metadata evidence, not visual recognition or anatomical verification.
const terms={
 'Left ventricle':'Pumps oxygenated blood into the aorta and systemic circulation.',
 'Right ventricle':'Pumps blood toward the lungs through the pulmonary trunk.',
 'Left atrium':'Receives oxygenated blood from the pulmonary veins.',
 'Right atrium':'Receives systemic venous blood.',
 'Aorta':'Carries oxygenated blood from the left ventricle to the systemic circulation.',
 'Pulmonary trunk':'Carries blood from the right ventricle toward the pulmonary arteries.',
 'Pulmonary artery':'Carries blood from the heart toward the lungs.',
 'Pulmonary vein':'Returns oxygenated blood from the lungs to the left atrium.',
 'Superior vena cava':'Returns blood from the upper body to the right atrium.',
 'Inferior vena cava':'Returns blood from the lower body to the right atrium.',
 'Coronary arteries':'Supply oxygenated blood to heart muscle.',
 'Mitral valve':'Controls flow from the left atrium into the left ventricle.',
 'Tricuspid valve':'Controls flow from the right atrium into the right ventricle.',
 'Aortic valve':'Helps prevent backflow from the aorta into the left ventricle.',
 'Pulmonary valve':'Helps prevent backflow into the right ventricle.',
 'Left lung':'Organ involved in gas exchange.',
 'Right lung':'Organ involved in gas exchange.',
 'Trachea':'Conducts air toward the bronchi.',
 'Bronchus':'Conducts air into a lung.',
 'Nucleus':'Contains most of a eukaryotic cell’s genetic material.',
 'Mitochondrion':'Produces much of the ATP used by a cell.',
 'Cell membrane':'Regulates exchange between a cell and its surroundings.',
 'Golgi apparatus':'Modifies and sorts proteins and lipids.',
 'Endoplasmic reticulum':'Participates in protein or lipid synthesis, depending on its type.',
 'Piston rings':'Help seal the gap between piston and cylinder.',
 'Piston':'Moves within the cylinder, transmitting force to the connecting rod.',
 'Crankshaft':'Converts reciprocating motion into rotation in a piston engine.',
 'Connecting rod':'Links the piston to the crankshaft.',
 'Crank pin':'Connects a connecting rod to an offset crankshaft journal.',
 'Cylinder head':'Closes the top of the cylinders and may house valves and spark plugs.',
 'Engine block':'Supports cylinders and other engine components.',
 'Cylinder':'Guides piston movement.',
 'Spark plug':'Ignites the air-fuel mixture in a spark-ignition engine.',
 'Flywheel':'Stores rotational energy and helps smooth speed fluctuations.',
 'Camshaft':'Controls valve timing in many engines.',
 'Intake manifold':'Distributes intake air to cylinders.',
 'Exhaust manifold':'Collects exhaust gases from cylinders.',
 'Drive gear':'Transmits rotary motion to a mating gear.',
 'Driven gear':'Receives rotary motion from a mating gear.',
 'Bearing':'Supports a rotating or moving shaft and reduces friction.',
 'Gear':'Transmits motion and torque through meshing teeth.',
 'Gripper':'Holds or manipulates objects at the end of a robot arm.',
 'Roof':'Covers a building and protects its interior.',
 'Window':'Provides daylight and may provide ventilation.',
 'Door':'Provides access between spaces.',
 'Staircase':'Connects levels of a building.',
 'Balcony':'An elevated platform extending from a building.',
 'Concrete slab':'A flat structural element that may form a floor or roof.',
 'Structural walls':'Walls that may carry loads or divide spaces; verify the actual design.',
 'Column':'A vertical structural member that may transfer loads.',
 'Beam':'A structural member that may transfer loads to supports.',
 'Foundation':'Transfers building loads to the ground.',
 'Floor':'A horizontal level or walking surface.',
 'Deck':'The platform of a bridge or other structure.',
 'Stay cables':'Support a cable-stayed bridge deck by transferring forces to pylons.',
 'Steel pylons':'Vertical towers supporting stay cables.',
 'Concrete piers':'Supports transferring bridge loads toward the foundations.',
 'Sofa':'Seating furniture.',
 'Kitchen cabinetry':'Storage units in a kitchen.',
 'Bed frame':'Supports a mattress.',
 'Glazing':'Glass or similar transparent material in a building opening.'
};
export const normalize=s=>String(s||'').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/([A-Z])([A-Z][a-z])/g,'$1 $2').replace(/[^a-zA-Z0-9]+/g,' ').toLowerCase().trim().replace(/\s+/g,' ');
const aliases={'lv':'Left ventricle','rv':'Right ventricle','la':'Left atrium','ra':'Right atrium','leftventricle':'Left ventricle','rightventricle':'Right ventricle','leftatrium':'Left atrium','rightatrium':'Right atrium','crank shaft':'Crankshaft','conrod':'Connecting rod','con rod':'Connecting rod','connectingrod':'Connecting rod','crankshaft':'Crankshaft','cylinderhead':'Cylinder head','sparkplug':'Spark plug','mitochondria':'Mitochondrion','stairs':'Staircase','windows':'Window','doors':'Door','columns':'Column','beams':'Beam'};
const generic=/^(?:(?:mesh|object|node|group|scene|root|default|material|primitive|geometry|model|part|sketchfab|gltf|cube|sphere|plane|cylinder|poly|surface|shape|untitled|transform|empty|merged|body|component|unnamed|none|null)(?:\s+\d+)*|\d+)$/;
export function classifyName(raw,domain=''){const s=normalize(raw);if(!s)return null;const short=s.replace(/\s+\d+$/,'');const alias=aliases[short];if(alias&&(!['lv','rv','la','ra'].includes(short)||domain==='biology'))return alias;const exact=Object.keys(terms).find(k=>normalize(k)===short);if(exact)return exact;if(generic.test(s))return null;return Object.keys(terms).sort((a,b)=>b.length-a.length).find(k=>new RegExp('(?:^| )'+normalize(k)+'(?: |$)').test(s))||null;}
export function describePart(names,id,domain='',imported=true){const source=names.filter(Boolean).map(String).slice(0,8);for(const raw of source){const name=classifyName(raw,domain);if(name)return {id,name,sourceName:raw,kind:imported?'metadata':'built-in',description:terms[name]};}const raw=source.find(n=>normalize(n)&&!generic.test(normalize(n)));return {id,name:raw||'Mesh '+(id+1),sourceName:raw||source[0]||'',kind:imported?'unidentified':'built-in',description:''};}
export const explanation=name=>terms[classifyName(name)||name]||'';
export function findAnnotation(items,query){const q=normalize(query);if(!q)return null;const exact=items.filter(p=>normalize(p.name)===q||normalize(p.sourceName)===q);if(exact.length===1)return exact[0];if(exact.length>1)return null;const canonical=classifyName(query);const matches=items.filter(p=>p.kind!=='unidentified'&&canonical&&normalize(p.name)===normalize(canonical));return matches.length===1?matches[0]:null;}
export function annotationCommand(text){const s=normalize(text).replace(/^(?:hey holodesk|hey holo desk|please) /,'');if(/^(show|enable|display)( all)? (labels|annotations)$/.test(s))return {action:'labels',value:true};if(/^(hide|disable|remove)( all)? (labels|annotations)$/.test(s))return {action:'labels',value:false};if(/^(which part is this|what part is this|what is this part|what does this (part|component|structure) do|explain this (part|component|structure))$/.test(s))return {action:'explainPart'};const m=s.match(/^(?:show me|show|highlight|find|label|explain|describe|what is) (?:the )?(.+)$/);return m?{action:'findPart',value:m[1]}:null;}
export function manualAnnotation(id,part,point,name,description){if(!Number.isInteger(part)||part<0||!Array.isArray(point)||point.length!==3||!point.every(Number.isFinite))return null;name=String(name||'').trim().slice(0,64);if(!name)return null;return {id:String(id),part,point:[...point],name,description:String(description||'').trim().slice(0,240),kind:'manual'};}
export const MAX_MANUAL=12;
export function loadAnnotations(asset){if(!asset?.id)return [];try{const a=JSON.parse(localStorage.getItem('holodesk-annotations:'+asset.id)||'[]');return Array.isArray(a)?a.slice(0,MAX_MANUAL).map(x=>manualAnnotation(x.id,x.part,x.point,x.name,x.description)).filter(Boolean):[];}catch{return [];}}
export function saveAnnotations(asset,items){if(!asset?.id)return false;try{localStorage.setItem('holodesk-annotations:'+asset.id,JSON.stringify(items));return true;}catch{return false;}}
