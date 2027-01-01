import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/wood-cut-list/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('wood-cut-list computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.boards.length,2);assert.equal(r.waste,1391);assert.equal(r.boards[0].used,2106);})(r);assert.ok(r.files.length>0);});
test('wood-cut-list rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.parts[0].length=99999;})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('wood-cut-list handles boundary cases and domain constraints',function(){const v=defaults();v.parts=[{name:'A',length:2400,qty:1}];assert.equal(compute(v).waste,0);v.parts=[{name:'A',length:1200,qty:2}];assert.equal(compute(v).boards.length,2);v.kerf=0;assert.equal(compute(v).boards.length,1);});
