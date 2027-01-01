import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/display-shelf-planner/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('display-shelf-planner computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.warnings.length,0);assert.equal(r.bay,142/3);})(r);assert.ok(r.files.length>0);});
test('display-shelf-planner rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.objects[0].level=99;})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('display-shelf-planner handles boundary cases and domain constraints',function(){const v=defaults();v.objects[1].level=1;v.objects[1].x=15;assert.ok(compute(v).warnings.some(x=>x.includes('chồng')));v.objects[1].x=50;v.objects[1].depth=50;assert.ok(compute(v).warnings.some(x=>x.includes('chiều sâu')));});

test('display-shelf-planner SVG preserves centimeter dimensions',()=>{const r=compute(defaults());assert.match(r.files.find(f=>f.name.endsWith('.svg')).content, /width="[0-9.]+cm"/);});
