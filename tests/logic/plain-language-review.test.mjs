import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../tools/plain-language-review/core.mjs';
const defaults=Object.fromEntries(m.spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('default example produces downloadable output',()=>{const r=m.spec.run(defaults);assert.ok(r.summary);assert.ok(r.text);assert.ok(r.files.length);for(const file of r.files){assert.ok(file.name);assert.ok(file.content);}});
test('flags long sentences and unexplained user terms while retaining manual revision',()=>{const r=m.review({text:'KPI chưa giải thích trong câu dài này. Hãy gửi báo cáo.',terms:'KPI',limit:5});assert.ok(r[0].issues.some(s=>s.startsWith('Câu dài')));assert.ok(r[0].issues.some(s=>s.includes('KPI')));assert.equal(r[1].issues.length,0);assert.equal(m.review({text:'Hãy đọc KPI.',terms:'KPI = chỉ số',limit:20})[0].issues.length,0);assert.throws(()=>m.review({...defaults,text:''}),/Văn bản/);});
