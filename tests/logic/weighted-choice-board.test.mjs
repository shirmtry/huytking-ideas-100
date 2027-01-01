import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/weighted-choice-board/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('weighted-choice-board computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.ranking[0].name,'B');assert.ok(Math.abs(r.ranking[0].total-7.8)<1e-9);})(r);assert.ok(r.files.length>0);});
test('weighted-choice-board rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.options[0].scores='11,3';})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('weighted-choice-board handles boundary cases and domain constraints',function(){const v=defaults();v.criteria[1].weight=0;assert.equal(compute(v).ranking[0].name,'A');v.change=-100;assert.throws(()=>compute(v));});
