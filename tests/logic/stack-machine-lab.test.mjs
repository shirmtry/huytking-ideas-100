import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../tools/stack-machine-lab/core.mjs';
const defaults=Object.fromEntries(m.spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('default example produces downloadable output',()=>{const r=m.spec.run(defaults);assert.ok(r.summary);assert.ok(r.text);assert.ok(r.files.length);for(const file of r.files){assert.ok(file.name);assert.ok(file.content);}});
test('executes arithmetic operand order, stack operations and HALT',()=>{assert.deepEqual(m.stackMachine(defaults).stack,[20]);assert.deepEqual(m.stackMachine({program:'PUSH 9\nPUSH 3\nDIV\nDUP\nADD\nHALT\nPUSH 99'}).stack,[6]);assert.deepEqual(m.stackMachine({program:'PUSH 2\nPUSH 8\nSWAP\nSUB'}).stack,[6]);assert.throws(()=>m.stackMachine({program:'ADD'}),/stack cần 2/);assert.throws(()=>m.stackMachine({program:'PUSH 1\nPUSH 0\nDIV'}),/chia cho 0/);assert.throws(()=>m.stackMachine({program:'eval alert(1)'}),/lệnh không hợp lệ/);});


test('rejects unreachable malformed instructions and does not execute past HALT',()=>{assert.deepEqual(m.stackMachine({program:'PUSH -2\nDUP\nMUL\nHALT\nDROP\nDROP'}).stack,[4]);assert.throws(()=>m.stackMachine({program:'PUSH 1\nSWAP'}),/stack cần 2/);assert.throws(()=>m.stackMachine({program:'HALT\nBAD'}),/lệnh không hợp lệ/);});
