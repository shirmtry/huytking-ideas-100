import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../tools/caption-style-preview/core.mjs';
const defaults=Object.fromEntries(m.spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('default example produces downloadable output',()=>{const r=m.spec.run(defaults);assert.ok(r.summary);assert.ok(r.text);assert.ok(r.files.length);for(const file of r.files){assert.ok(file.name);assert.ok(file.content);}});
test('uses linear sRGB contrast for black white and equal colors',()=>{assert.equal(m.contrast('#000000','#ffffff'),21);assert.equal(m.contrast('#123456','#123456'),1);assert.throws(()=>m.contrast('red','#fff'),/Màu/);assert.ok(m.spec.run({...defaults,foreground:'#ffffff',background:'#ffffff'}).text.includes('Dưới'));});
