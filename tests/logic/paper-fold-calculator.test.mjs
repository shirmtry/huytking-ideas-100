import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/paper-fold-calculator/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('paper-fold-calculator computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.panel.width,148.5);assert.equal(r.panel.count,2);})(r);assert.ok(r.files.length>0);});
test('paper-fold-calculator rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.margin=100;})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('paper-fold-calculator handles boundary cases and domain constraints',function(){const v=defaults();v.parts=3;v.folds=3;v.margin=0;const r=compute(v);assert.equal(r.panel.count,27);assert.equal(r.panel.width,11);v.margin=6;assert.throws(()=>compute(v));});
