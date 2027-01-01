import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/dimensional-analysis-lab/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('dimensional-analysis-lab computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.quantity.value,2.3);assert.deepEqual(r.quantity.dims,[1,0,0,0,0,0,0]);})(r);assert.ok(r.files.length>0);});
test('dimensional-analysis-lab rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.expression='1*m + 2*s';})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('dimensional-analysis-lab handles boundary cases and domain constraints',function(){const v=defaults();v.expression='1*N/(1*kg)';assert.deepEqual(compute(v).quantity.dims,[1,0,-2,0,0,0,0]);v.expression='1*m/0';assert.throws(()=>compute(v));v.expression='2*(3*m)^2';assert.equal(compute(v).quantity.value,18);});
