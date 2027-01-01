import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../tools/alt-text-inventory/core.mjs';
const defaults=Object.fromEntries(m.spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('default example produces downloadable output',()=>{const r=m.spec.run(defaults);assert.ok(r.summary);assert.ok(r.text);assert.ok(r.files.length);for(const file of r.files){assert.ok(file.name);assert.ok(file.content);}});
test('distinguishes decorative images from missing descriptions',()=>{const r=m.inventory({images:'a.png|Nội dung||không\nb.svg|Trang trí||có'});assert.equal(r[0].issue,'Thiếu mô tả');assert.equal(r[1].decorative,true);assert.throws(()=>m.inventory({images:'x|Trang trí|nội dung|có'}),/alt rỗng/);assert.throws(()=>m.inventory({images:'bad'}),/Dòng 1/);});
