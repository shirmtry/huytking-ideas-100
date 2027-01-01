import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/fair-rota-planner/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('fair-rota-planner computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.missing,0);assert.deepEqual(r.shifts.map(s=>s.assigned.length),[1,1,1]);})(r);assert.ok(r.files.length>0);});
test('fair-rota-planner rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.overrides=[{shift:'S9',name:'An'}];})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('fair-rota-planner handles boundary cases and domain constraints',function(){const v=defaults();v.members.forEach(m=>m.max=0);const r=compute(v);assert.equal(r.missing,3);assert.ok(r.shifts.every(s=>s.assigned.length===0));v.members[0].max=2;v.overrides=[{shift:'S1',name:'An'},{shift:'S1',name:'An'}];assert.throws(()=>compute(v));});
