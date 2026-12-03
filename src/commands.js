export function parseCommand(text){const s=text.toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim().replace(/^please /,'').replace(/ please$/,'').replace(/work space/g,'workspace');let m;
if(/^(clear|empty|clean) (the )?(workspace|scene|screen)$|^(delete|remove|clear) (all objects|everything)$/.test(s))return {action:'clear'};
if(m=s.match(/^(add|show|select) (cube|sphere|torus)$/))return {action:m[1]==='select'?'select':'add',value:m[2]};
if(m=s.match(/^(move|rotate|scale) mode$/))return {action:'mode',value:m[1]};
if(m=s.match(/^make it (red|blue|green|purple|white)$/))return {action:'color',value:m[1]};
return ({'rotate left':{action:'rotate',value:-1},'rotate right':{action:'rotate',value:1},'zoom in':{action:'scale',value:1.2},'zoom out':{action:'scale',value:1/1.2},'delete object':{action:'delete'},'clear workspace':{action:'clear'},'reset scene':{action:'reset'},'start spinning':{action:'spin',value:true},'stop spinning':{action:'spin',value:false}})[s]||null;}