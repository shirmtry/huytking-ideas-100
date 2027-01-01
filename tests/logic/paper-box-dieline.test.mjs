import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/paper-box-dieline/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('paper-box-dieline computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.dimensions.width,363);assert.equal(r.dimensions.height,165);assert.match(r.svg,/stroke-dasharray/);})(r);assert.ok(r.files.length>0);});
test('paper-box-dieline rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.length=0;})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('paper-box-dieline handles boundary cases and domain constraints',function(){const v=defaults();v.thickness=0;assert.deepEqual(compute(v).dimensions,{width:359,height:164});v.glue=100;assert.throws(()=>compute(v));});
