export function parseCommand(text) {
 const s=String(text).toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim().replace(/^(?:(?:hey holodesk|please|can you|could you|would you)\s+)+/,'').replace(/\s+please$/,'').replace(/\bwork space\b/g,'workspace');
 let m;
 if(/^(undo|undo that)$/.test(s))return {action:'undo'};
 if(/^(redo|redo that)$/.test(s))return {action:'redo'};
 if(m=s.match(/^(?:show|use|make it|make this) (solid|wireframe|transparent|metallic)(?: mode| model)?$/))return {action:'style',value:m[1],...(s.includes('this')?{target:'hover'}:{})};
 if(/^(explode|disassemble)(?: the model| it)?$/.test(s))return {action:'explode',value:1};
 if(/^(assemble|reassemble)(?: the model| it)?$/.test(s))return {action:'explode',value:0};
 if(/^(duplicate|copy)(?: it| the object)?$/.test(s))return {action:'duplicate'};
 if(m=s.match(/^(?:constrain to|lock to) (x|y|z)(?: axis)?$/))return {action:'axis',value:m[1]};
 if(/^(free axis|unlock axes)$/.test(s))return {action:'axis',value:'free'};
 if(m=s.match(/^rotate (?:it |this )?(?:around )?(?:the )?([xyz])(?: axis)? (?:by )?(\d+) degrees$/))return {action:'rotate',axis:m[1],degrees:Number(m[2])};
 if(m=s.match(/^arrange (?:them |objects )?(?:in )?(?:a )?(circle|line)$/))return {action:'arrange',value:m[1]};
 if(m=s.match(/^make this (red|blue|green|purple|white|yellow|orange|pink|cyan)$/))return {action:'color',value:m[1],target:'hover'};
 if(/^(?:clear|empty|clean) (?:the )?(?:workspace|scene|screen)$|^(?:delete|remove|clear) (?:all(?: the)? objects|everything)$/.test(s))return {action:'clear'};
 if(/^(?:reset|restart) (?:the )?(?:scene|workspace)$/.test(s))return {action:'reset'};
 if(m=s.match(/^(add|create|insert|show(?: me)?|select|choose|pick) (?:a |an |the )?(cube|sphere|torus|ball|ring|earth|solar system|engine|dna|robot|avocado|fish|boom box)$/))return {action:/^(select|choose|pick)$/.test(m[1])?'select':'add',value:({ball:'sphere',ring:'torus','solar system':'solar',engine:'engine','boom box':'boombox'})[m[2]]||m[2]};
 if(m=s.match(/^(?:(?:switch|change|go) to )?(move|rotate|scale|rotation|scaling|movement) mode$/))return {action:'mode',value:({rotation:'rotate',scaling:'scale',movement:'move'})[m[1]]||m[1]};
 if(m=s.match(/^(?:make|turn) (?:it|the object) (red|blue|green|purple|white|yellow|orange|pink|cyan)$|^change (?:its |the )?colou?r to (red|blue|green|purple|white|yellow|orange|pink|cyan)$/))return {action:'color',value:m[1]||m[2]};
 if(/^(?:zoom in|(?:make (?:it|the object) (?:bigger|larger)|enlarge(?: it)?|increase (?:its |the )?size|scale up))$/.test(s))return {action:'scale',value:1.2};
 if(/^(?:zoom out|make (?:it|the object) smaller|shrink(?: it)?|decrease (?:its |the )?size|scale down)$/.test(s))return {action:'scale',value:1/1.2};
 if(m=s.match(/^(?:rotate|turn|spin)(?: it| the object)?(?: to the)? (left|right|clockwise|counterclockwise|anticlockwise|counter clockwise|anti clockwise)$/))return {action:'rotate',value:/^(right|clockwise)$/.test(m[1])?1:-1};
 if(/^(?:delete|remove) (?:it|(?:the |selected )?object)$/.test(s))return {action:'delete'};
 if(/^(?:start|resume|enable) (?:auto )?(?:spinning|rotation)$/.test(s))return {action:'spin',value:true};
 if(/^(?:stop|pause|disable) (?:auto )?(?:spinning|rotation)$/.test(s))return {action:'spin',value:false};
 return null;
}
