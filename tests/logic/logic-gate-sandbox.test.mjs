import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../tools/logic-gate-sandbox/core.mjs';
const defaults=Object.fromEntries(m.spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('default example produces downloadable output',()=>{const r=m.spec.run(defaults);assert.ok(r.summary);assert.ok(r.text);assert.ok(r.files.length);for(const file of r.files){assert.ok(file.name);assert.ok(file.content);}});
test('evaluates connected gates and builds every truth row',()=>{const r=m.circuit({inputs:'A=1\nB=1',gates:'X=AND(A,B)\nOUT=NOT(X)',output:'OUT'});assert.equal(r.values.OUT,0);assert.deepEqual(r.truth.map(x=>x.OUT),[1,1,1,0]);assert.throws(()=>m.circuit({...defaults,gates:'OUT=NOT(OUT)'}),/chu trình/);assert.throws(()=>m.circuit({...defaults,gates:'OUT=AND(A,Z)'}),/chưa được định nghĩa/);assert.throws(()=>m.circuit({...defaults,gates:'OUT=NOT(A,B)'}),/Số đầu vào/);});
