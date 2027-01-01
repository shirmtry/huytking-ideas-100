import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../tools/accessible-table-builder/core.mjs';
const defaults=Object.fromEntries(m.spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('default example produces downloadable output',()=>{const r=m.spec.run(defaults);assert.ok(r.summary);assert.ok(r.text);assert.ok(r.files.length);for(const file of r.files){assert.ok(file.name);assert.ok(file.content);}});
test('generates caption, column groups and explicit header associations',()=>{const r=m.tableHTML({caption:'<script>',data:'Tên|A|B\nLan|2|3',rowHeaders:true,groups:'Tên|1\nSố liệu|2'});assert.equal(r.rows,1);assert.ok(r.html.includes('headers="col-1 row-0"'));assert.ok(r.html.includes('scope="colgroup"'));assert.ok(r.html.includes('&lt;script&gt;'));assert.throws(()=>m.tableHTML({...defaults,data:'A|B\n1'}),/số ô/);assert.throws(()=>m.tableHTML({...defaults,groups:'Nhóm|1'}),/Tổng cột/);});
