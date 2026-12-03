import {test} from 'node:test';import assert from 'node:assert/strict';import {history,arrange,interpolate,distance,angle,make} from '../src/scene.js';
test('undo redo independent snapshots',()=>{const h=history(),o=make('cube');h.record([o]);o.scale=2;assert.equal(h.undo([o])[0].scale,1);assert.equal(h.redo([])[0].scale,2);});
test('distance and angle',()=>{assert.equal(distance([0,0,0],[3,4,0]),5);assert.equal(angle([1,0,0],[0,0,0],[0,1,0]),90);});
test('shortest rotation interpolation',()=>{const a=make('cube'),b={...a,rotation:[0,0,-3.1]};a.rotation=[0,0,3.1];assert.ok(interpolate([a],[b],.5)[0].rotation[2]>3);});
test('arrange circle',()=>{const a=[make('cube'),make('sphere')];arrange(a,'circle');assert.equal(a[0].position[0],2.5);assert.equal(a[1].position[0],-2.5);});
