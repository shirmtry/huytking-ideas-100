import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/timezone-meeting-grid/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('timezone-meeting-grid computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.slots.length,3);assert.match(r.text,/3 khung/);assert.ok(r.files.some(x=>x.name.endsWith('.ics')&&x.content.includes('20270105T090000Z')));})(r);assert.ok(r.files.length>0);});
test('timezone-meeting-grid rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.cities[0].zone='Wrong/Zone';})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('timezone-meeting-grid handles boundary cases and domain constraints',function(){const v=defaults();v.cities=[{city:'NY',zone:'America/New_York',start:'09:00',end:'17:00'},{city:'London',zone:'Europe/London',start:'09:00',end:'17:00'}];const winter=compute(v);v.day='2027-03-15';v.chosen='2027-03-15T14:00';const spring=compute(v);assert.equal(winter.slots.length,5);assert.equal(spring.slots.length,7);});
