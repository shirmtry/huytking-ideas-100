import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/date-format-inspector/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('date-format-inspector computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.ambiguous,true);assert.equal(r.interpretations.length,2);assert.match(r.text,/2027-04-03/);})(r);assert.ok(r.files.length>0);});
test('date-format-inspector rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.input='31/02/2027';})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('date-format-inspector handles boundary cases and domain constraints',function(){const v=defaults();v.input='29/02/2028';assert.equal(compute(v).interpretations[0].value,'2028-02-29');v.input='01/01/2027';assert.equal(compute(v).ambiguous,false);v.input='29/02/2027';assert.throws(()=>compute(v));});
