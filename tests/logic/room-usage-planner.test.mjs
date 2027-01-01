import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/room-usage-planner/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('room-usage-planner computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.conflicts.length,1);assert.equal(r.utilization[0][1],180);assert.equal(r.utilization[0][3],'6.00%');})(r);assert.ok(r.files.length>0);});
test('room-usage-planner rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.close=7;})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('room-usage-planner handles boundary cases and domain constraints',function(){const v=defaults();v.bookings[1].start='2027-01-04T11:00';assert.equal(compute(v).conflicts.length,0);assert.equal(compute(v).utilization[0][1],180);v.week='2027-02-01';assert.equal(compute(v).utilization[0][1],0);});
