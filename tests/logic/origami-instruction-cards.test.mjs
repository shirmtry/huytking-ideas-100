import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/origami-instruction-cards/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('origami-instruction-cards computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.steps.length,3);assert.match(r.html,/Bước 3/);})(r);assert.ok(r.files.length>0);});
test('origami-instruction-cards rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.steps[0].diagram='unknown';})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('origami-instruction-cards handles boundary cases and domain constraints',function(){const v=defaults();v.steps.reverse();const r=compute(v);assert.equal(r.steps[0].diagram,'Gấp ngang');v.steps[0].instruction='<b>unsafe</b>';assert.ok(compute(v).html.includes('&lt;b&gt;'));});
