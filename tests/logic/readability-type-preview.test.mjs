import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../tools/readability-type-preview/core.mjs';
const defaults=Object.fromEntries(m.spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('default example produces downloadable output',()=>{const r=m.spec.run(defaults);assert.ok(r.summary);assert.ok(r.text);assert.ok(r.files.length);for(const file of r.files){assert.ok(file.name);assert.ok(file.content);}});
test('preserves text with selected layout values and escapes HTML',()=>{const r=m.typography({...defaults,text:'<img src=x>',size:24,leading:2,width:40});assert.equal(r.size,24);assert.equal(r.fontB,'Georgia, serif');assert.ok(m.spec.run({...defaults,text:'<script>x</script>'}).html.includes('&lt;script&gt;'));assert.throws(()=>m.typography({...defaults,size:0}),/Cỡ chữ/);assert.throws(()=>m.typography({...defaults,fontA:'injected'}),/Font/);});
