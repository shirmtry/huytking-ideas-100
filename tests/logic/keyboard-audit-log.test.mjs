import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../tools/keyboard-audit-log/core.mjs';
const defaults=Object.fromEntries(m.spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('default example produces downloadable output',()=>{const r=m.spec.run(defaults);assert.ok(r.summary);assert.ok(r.text);assert.ok(r.files.length);for(const file of r.files){assert.ok(file.name);assert.ok(file.content);}});
test('sorts focus order per page and rejects collisions',()=>{const row='/a|2|Nút|Tab|không|Bấm Tab\n/a|1|Link|Tab|có|Mở dialog';const r=m.audit({entries:row});assert.equal(r[0].order,1);assert.equal(r[0].trap,true);assert.throws(()=>m.audit({entries:row+'\n/a|1|Khác|Tab|không|Tải trang'}),/Trùng/);assert.throws(()=>m.audit({entries:'/a|0|x|Tab|có|Bước'}),/Thứ tự/);});
