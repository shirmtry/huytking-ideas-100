import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/retrospective-board/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('retrospective-board computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.votes,6);assert.ok(r.files.some(f=>f.name==='bien-ban.md'));})(r);assert.ok(r.files.length>0);});
test('retrospective-board rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.budget=1;})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('retrospective-board handles boundary cases and domain constraints',function(){const v=defaults();v.cards[0].content='<img src=x onerror=alert(1)>';assert.ok(compute(v).html.includes('&lt;img'));assert.ok(!compute(v).html.includes('<img'));v.cards[0].due='2027-02-30';assert.throws(()=>compute(v));});
