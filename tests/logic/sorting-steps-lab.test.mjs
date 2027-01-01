import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../tools/sorting-steps-lab/core.mjs';
const defaults=Object.fromEntries(m.spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('default example produces downloadable output',()=>{const r=m.spec.run(defaults);assert.ok(r.summary);assert.ok(r.text);assert.ok(r.files.length);for(const file of r.files){assert.ok(file.name);assert.ok(file.content);}});
test('all algorithms sort duplicate and negative values with truthful counters',()=>{for(const algorithm of ['bubble','insertion','merge']){const r=m.sorting({...defaults,numbers:'3,-1,3,0',algorithm});assert.deepEqual(r.sorted,[-1,0,3,3]);assert.ok(r.compares>0);assert.deepEqual(r.frames[0].values,[3,-1,3,0]);if(algorithm==='merge'){assert.equal(r.swaps,0);assert.ok(r.writes>0);}else assert.ok(r.swaps>0);}assert.equal(m.sorting({...defaults,numbers:'1'}).frames.length,1);assert.throws(()=>m.sorting({...defaults,numbers:'1,bad'}),/Phần tử/);});


test('forty deterministic arrays agree with an independent numeric ordering',()=>{let state=17;for(let trial=0;trial<40;trial++){const input=Array.from({length:1+trial%17},()=>{state=(state*48271)%2147483647;return state%41-20;});const expected=[...input].sort((a,b)=>a-b);for(const algorithm of ['bubble','insertion','merge']){const r=m.sorting({...defaults,numbers:input.join(','),algorithm});assert.deepEqual(r.sorted,expected);assert.deepEqual(r.frames.at(-1).values,expected);}}});
