import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/reading-circle-cards/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('reading-circle-cards computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.sessions,2);assert.match(r.html,/Ghi chú/);})(r);assert.ok(r.files.length>0);});
test('reading-circle-cards rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.questions[0].question='';})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('reading-circle-cards handles boundary cases and domain constraints',function(){const v=defaults();v.questions[0].question='<script>alert(1)</script>';const r=compute(v);assert.ok(r.html.includes('&lt;script&gt;'));assert.ok(!r.html.includes('<script>'));v.questions[1].session='Buổi 1';assert.equal(compute(v).sessions,1);});
