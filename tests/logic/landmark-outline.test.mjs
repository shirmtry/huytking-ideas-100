import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../tools/landmark-outline/core.mjs';
const defaults=Object.fromEntries(m.spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('default example produces downloadable output',()=>{const r=m.spec.run(defaults);assert.ok(r.summary);assert.ok(r.text);assert.ok(r.files.length);for(const file of r.files){assert.ok(file.name);assert.ok(file.content);}});
test('builds tree and identifies unnamed or duplicate landmarks',()=>{const r=m.landmarks({structure:'header|Đầu|0\nnav||1\nmain|Nội dung|0'});assert.equal(r.rows[1].parent,1);assert.ok(r.issues.some(s=>s.includes('thiếu tên')));assert.ok(r.html.includes('<nav>'));assert.throws(()=>m.landmarks({structure:'main|Nội dung|1'}),/Vùng cha/);assert.throws(()=>m.landmarks({structure:'script|x|0'}),/loại vùng/);assert.ok(m.landmarks({structure:'main|A|0\nmain|B|0'}).issues.includes('Cần đúng một vùng main'));});
