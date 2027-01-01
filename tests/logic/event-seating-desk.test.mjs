import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/event-seating-desk/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('event-seating-desk computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.unseated.length,0);assert.equal(r.guests[0].table,r.guests[1].table);})(r);assert.ok(r.files.length>0);});
test('event-seating-desk rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.guests[0].table=99;})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('event-seating-desk handles boundary cases and domain constraints',function(){const v=defaults();v.capacity=1;assert.equal(compute(v).unseated.length,2);v.capacity=4;v.guests[0].table=1;v.guests[1].table=2;assert.throws(()=>compute(v));v.guests[1].table=1;v.search='chau';assert.match(compute(v).text,/Châu/);assert.ok(!compute(v).text.includes('Bình |'));});
