import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../tools/fraction-strips/core.mjs';
const defaults=Object.fromEntries(m.spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('default example produces downloadable output',()=>{const r=m.spec.run(defaults);assert.ok(r.summary);assert.ok(r.text);assert.ok(r.files.length);for(const file of r.files){assert.ok(file.name);assert.ok(file.content);}});
test('compares exactly by integer products, simplifies zero and finds common denominator',()=>{const r=m.fractions({an:1,ad:2,bn:3,bd:6});assert.equal(r.comparison,'=');assert.equal(r.lcm,6);assert.equal(r.reducedB,'1/2');assert.equal(m.fractions({an:0,ad:8,bn:1,bd:8}).reducedA,'0/1');assert.throws(()=>m.fractions({...defaults,ad:0}),/Mẫu A/);assert.throws(()=>m.fractions({...defaults,an:3,ad:2}),/Tử không/);});


test('all small fractions agree with exact cross products',()=>{for(let a=1;a<=8;a++)for(let b=1;b<=8;b++)for(let n=0;n<=a;n++)for(let k=0;k<=b;k++){const r=m.fractions({an:n,ad:a,bn:k,bd:b});assert.equal(r.commonA*a,n*r.lcm);assert.equal(r.commonB*b,k*r.lcm);assert.equal(r.comparison,n*b===k*a?'=':n*b<k*a?'<':'>');assert.equal(r.lcm%a,0);assert.equal(r.lcm%b,0);}});
