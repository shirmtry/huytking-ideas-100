import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/cross-stitch-grid/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('cross-stitch-grid computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.grid.length,6);assert.equal(r.counts[0][2],16);assert.ok(r.files.some(f=>f.name.endsWith('.svg')));})(r);assert.ok(r.files.length>0);});
test('cross-stitch-grid rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.palette[0].symbol='.';})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('cross-stitch-grid handles boundary cases and domain constraints',function(){const v=defaults();v.pattern='Z';assert.throws(()=>compute(v));v.pattern='A';const r=compute(v);assert.equal(r.counts[0][2],1);assert.equal(r.grid[5][7],'.');});
