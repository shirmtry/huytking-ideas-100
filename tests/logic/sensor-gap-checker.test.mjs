import test from 'node:test';
import assert from 'node:assert/strict';
import {sensorGaps} from '../../tools/sensor-gap-checker/core.mjs';
test('Sensor checker separates duplicates ordering and missing cadence',()=>{const r=sensorGaps('2027-01-01T00:00:00Z,1\n2027-01-01T00:03:00Z,2\n2027-01-01T00:03:00Z,3\n2027-01-01T00:02:00Z,4\ninvalid',60);assert.equal(r.total,1);assert.deepEqual(r.missing,['2027-01-01T00:01:00.000Z']);assert.deepEqual(r.duplicates,[3]);assert.deepEqual(r.disorder,[4]);assert.deepEqual(r.errors,[5]);assert.throws(()=>sensorGaps('',0),/khoảng/);});


test('Sensor diagnostics validate leap dates and cap large missing timestamp output',()=>{const r=sensorGaps('2028-02-29T23:59:00Z\n2028-03-01T00:01:00Z\n2027-02-29T00:00:00Z',60);assert.deepEqual(r.missing,['2028-03-01T00:00:00.000Z']);assert.deepEqual(r.errors,[3]);const big=sensorGaps('2027-01-01T00:00:00Z\n2027-01-02T00:00:00Z',1);assert.equal(big.total,86399);assert.equal(big.missing.length,2000);assert.equal(big.missing.at(-1),'2027-01-01T00:33:20.000Z');for(const v of [true,' ',0,-1])assert.throws(()=>sensorGaps('',v),/khoảng/);});
