import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../tools/geometry-transform-lab/core.mjs';
const defaults=Object.fromEntries(m.spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('default example produces downloadable output',()=>{const r=m.spec.run(defaults);assert.ok(r.summary);assert.ok(r.text);assert.ok(r.files.length);for(const file of r.files){assert.ok(file.name);assert.ok(file.content);}});
test('composes reflection then rotation then translation',()=>{const r=m.geometry({points:'1,0\n0,1\n0,0',dx:2,dy:3,angle:90,reflect:'x'});assert.ok(Math.abs(r.transformed[0][0]-2)<1e-9);assert.ok(Math.abs(r.transformed[0][1]-4)<1e-9);assert.ok(Math.abs(r.transformed[1][0]-3)<1e-9);assert.deepEqual(r.transformed[2],[2,3]);assert.throws(()=>m.geometry({...defaults,points:'0,0\n1,1'}),/3–40/);assert.throws(()=>m.geometry({...defaults,reflect:'bad'}),/Trục/);});
