import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/balcony-garden-layout/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('balcony-garden-layout computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.warnings.length,0);assert.match(r.html,/Lối đi 60 cm/);})(r);assert.ok(r.files.length>0);});
test('balcony-garden-layout rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.pots[0].x=299;})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('balcony-garden-layout handles boundary cases and domain constraints',function(){const v=defaults();v.pots[1].x=20;assert.ok(compute(v).warnings.some(x=>x.includes('chồng')));v.pots[1].x=70;v.pots[1].y=80;assert.ok(compute(v).warnings.some(x=>x.includes('lấn')));});

test('balcony-garden-layout SVG preserves centimeter dimensions',()=>{const r=compute(defaults());assert.match(r.files.find(f=>f.name.endsWith('.svg')).content, /width="[0-9.]+cm"/);});
