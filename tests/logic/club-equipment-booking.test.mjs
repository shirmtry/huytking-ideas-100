import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/club-equipment-booking/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('club-equipment-booking computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.conflicts.length,1);assert.match(r.text,/TRÙNG LỊCH/);})(r);assert.ok(r.files.length>0);});
test('club-equipment-booking rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.bookings[0].end='2027-01-05T08:00';})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('club-equipment-booking handles boundary cases and domain constraints',function(){const v=defaults();v.bookings[1].start='2027-01-05T11:00';assert.equal(compute(v).conflicts.length,0);v.bookings[1].start='2027-01-05T10:00';v.bookings[1].item='Máy quay';assert.equal(compute(v).conflicts.length,0);});
