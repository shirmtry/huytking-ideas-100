import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../tools/reduced-motion-gallery/core.mjs';
const defaults=Object.fromEntries(m.spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('default example produces downloadable output',()=>{const r=m.spec.run(defaults);assert.ok(r.summary);assert.ok(r.text);assert.ok(r.files.length);for(const file of r.files){assert.ok(file.name);assert.ok(file.content);}});
test('exports selected keyframes plus reduced-motion fallback',()=>{const css=m.motionCSS({...defaults,pattern:'spin',duration:3});assert.ok(css.includes('rotate(360deg)'));assert.ok(css.includes('@media (prefers-reduced-motion: reduce)'));assert.ok(m.motionCSS({...defaults,static:true}).endsWith('opacity: 1; }'));assert.throws(()=>m.motionCSS({...defaults,pattern:'unknown'}),/Mẫu/);assert.throws(()=>m.motionCSS({...defaults,duration:0}),/Thời gian/);});
