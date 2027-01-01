import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../tools/state-machine-playground/core.mjs';
const defaults=Object.fromEntries(m.spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('default example produces downloadable output',()=>{const r=m.spec.run(defaults);assert.ok(r.summary);assert.ok(r.text);assert.ok(r.files.length);for(const file of r.files){assert.ok(file.name);assert.ok(file.content);}});
test('applies events deterministically and preserves state on missing transition',()=>{const r=m.machine({...defaults,events:'bắt đầu\nunknown\nkết thúc'});assert.deepEqual(r.frames.map(f=>f.state),['Chờ','Chạy','Chạy','Xong']);assert.equal(r.frames[2].accepted,false);assert.throws(()=>m.machine({...defaults,initial:'missing'}),/không tồn tại/);assert.throws(()=>m.machine({...defaults,transitions:'Chờ,x,Chạy\nChờ,x,Xong'}),/chỉ có một/);});
