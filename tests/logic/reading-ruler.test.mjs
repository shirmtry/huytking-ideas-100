import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../tools/reading-ruler/core.mjs';
const defaults=Object.fromEntries(m.spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('default example produces downloadable output',()=>{const r=m.spec.run(defaults);assert.ok(r.summary);assert.ok(r.text);assert.ok(r.files.length);for(const file of r.files){assert.ok(file.name);assert.ok(file.content);}});
test('wraps words and clamps focus to last line',()=>{const r=m.ruler({...defaults,text:'one two three\nfour',width:10,height:30,line:99});assert.deepEqual(r.wrapped,['one two','three','four']);assert.equal(r.active,2);assert.throws(()=>m.ruler({...defaults,text:' '}),/Văn bản/);assert.throws(()=>m.ruler({...defaults,width:0}),/Độ rộng/);});test('splits long words without dropping characters',()=>{const r=m.ruler({...defaults,text:'abcdefghijklmnopqrstu',width:10});assert.equal(r.wrapped.join(''),'abcdefghijklmnopqrstu');});
