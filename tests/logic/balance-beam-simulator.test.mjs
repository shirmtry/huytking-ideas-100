import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../tools/balance-beam-simulator/core.mjs';
const defaults=Object.fromEntries(m.spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('default example produces downloadable output',()=>{const r=m.spec.run(defaults);assert.ok(r.summary);assert.ok(r.text);assert.ok(r.files.length);for(const file of r.files){assert.ok(file.name);assert.ok(file.content);}});
test('computes signed torques and balanced zero-distance loads',()=>{const r=m.balance(defaults);assert.equal(r.balanced,true);assert.ok(Math.abs(r.left-58.86)<1e-8);const off=m.balance({...defaults,objects:'A|2|-3\nB|2|2'});assert.equal(off.direction,'Bên trái hạ xuống');assert.equal(m.balance({...defaults,objects:'Trục|100|0'}).balanced,true);assert.throws(()=>m.balance({...defaults,objects:'A|-1|2'}),/Khối lượng/);assert.throws(()=>m.balance({...defaults,gravity:0}),/Gia tốc/);});
