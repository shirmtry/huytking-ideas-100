import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/seed-sowing-calendar/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('seed-sowing-calendar computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.events.length,9);assert.ok(r.events.some(e=>e.date==='2027-01-26'&&e.phase==='Sang chậu'));})(r);assert.ok(r.files.length>0);});
test('seed-sowing-calendar rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.batches[0].germination=22;})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('seed-sowing-calendar handles boundary cases and domain constraints',function(){const v=defaults();v.batches=[{name:'Lô nhuận',sow:'2028-02-28',germination:1,transplant:2,care:0}];const r=compute(v);assert.deepEqual(r.events.map(e=>e.date),['2028-02-28','2028-02-29','2028-03-01']);assert.ok(r.files.find(f=>f.name.endsWith('.ics')).content.includes('DTSTART;VALUE=DATE:20280229'));});
