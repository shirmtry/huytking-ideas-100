import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/skill-swap-board/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('skill-swap-board computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.matches.length,1);assert.equal(r.matches[0].common[0],'Tối T4');})(r);assert.ok(r.files.length>0);});
test('skill-swap-board rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.members.push(structuredClone(v.members[0]));})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('skill-swap-board handles boundary cases and domain constraints',function(){const v=defaults();v.members[0].teach='EXCEL';v.members[1].teach='Ve';assert.equal(compute(v).matches.length,1);v.members[1].slots='Sáng T7';assert.equal(compute(v).matches.length,0);});
