import test from 'node:test';
import assert from 'node:assert/strict';
import {logTimeline} from '../../tools/log-timeline/core.mjs';
test('Log timeline sorts source rows, computes gaps, and reports malformed timestamps',()=>{const r=logTimeline('2027-01-01T00:02:00Z ERROR End\n2027-01-01T00:00:00Z INFO Start\nbad\n2027-01-01T00:00:01Z WARNING Slow',30);assert.deepEqual(r.rows.map(x=>x.line),[2,4,1]);assert.equal(r.rows[2].gap,119);assert.equal(r.rows[2].pause,true);assert.deepEqual(r.errors,[3]);assert.equal(r.counts.WARN,1);assert.equal(logTimeline('2027-01-01T00:00:00Z INFO x',1,'ERROR').rows.length,0);});


test('Log timeline diagnoses impossible calendar dates and keeps equal timestamp source ordering',()=>{const r=logTimeline('2027-02-30T00:00:00Z INFO impossible\n2028-02-29T00:00:00Z INFO first\n2028-02-29T00:00:00Z ERROR second',0);assert.deepEqual(r.errors,[1]);assert.deepEqual(r.rows.map(x=>x.line),[2,3]);assert.equal(r.rows[1].gap,0);assert.equal(r.rows[1].pause,false);assert.throws(()=>logTimeline('',true),/khoảng/);});
