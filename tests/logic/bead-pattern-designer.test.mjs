import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/bead-pattern-designer/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('bead-pattern-designer computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.counts[0][2],48);assert.match(r.summary,/lặp 3 lần/);})(r);assert.ok(r.files.length>0);});
test('bead-pattern-designer rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.repeat=0;})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('bead-pattern-designer handles boundary cases and domain constraints',function(){const v=defaults();v.repeat=1;const one=compute(v).counts[0][2];v.repeat=12;assert.equal(compute(v).counts[0][2],one*12);v.pattern='Z';assert.throws(()=>compute(v));});
