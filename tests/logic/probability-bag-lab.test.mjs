import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../tools/probability-bag-lab/core.mjs';
const defaults=Object.fromEntries(m.spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('default example produces downloadable output',()=>{const r=m.spec.run(defaults);assert.ok(r.summary);assert.ok(r.text);assert.ok(r.files.length);for(const file of r.files){assert.ok(file.name);assert.ok(file.content);}});
test('seed repeats sequence and no replacement exhausts exactly the bag',()=>{const v={bag:'Đỏ|3\nXanh|2',replace:false,draws:5,seed:42},r=m.sampleBag(v);assert.deepEqual(r,m.sampleBag(v));assert.deepEqual(r.colors.map(c=>c.observed),[3,2]);assert.equal(r.colors.reduce((s,c)=>s+c.remaining,0),0);assert.throws(()=>m.sampleBag({...v,draws:6}),/Không hoàn lại/);assert.throws(()=>m.sampleBag({...v,bag:'Đỏ|0'}),/Số viên/);assert.equal(m.sampleBag({...v,draws:0}).sequence.length,0);});
