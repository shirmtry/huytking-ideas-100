import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../tools/color-vision-preview/core.mjs';
const defaults=Object.fromEntries(m.spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('default example produces downloadable output',()=>{const r=m.spec.run(defaults);assert.ok(r.summary);assert.ok(r.text);assert.ok(r.files.length);for(const file of r.files){assert.ok(file.name);assert.ok(file.content);}});
test('transforms channels and keeps neutral endpoints',()=>{assert.equal(m.transformColor('#ffffff','protanopia'),'#ffffff');assert.equal(m.transformColor('#000000','tritanopia'),'#000000');assert.equal(m.transformColor('#ff0000','grayscale'),'#363636');assert.throws(()=>m.transformColor('url(x)','protanopia'),/Màu/);assert.throws(()=>m.palette({...defaults,colors:'name|#123'}),/Màu/);});
