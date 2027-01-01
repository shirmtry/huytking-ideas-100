import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/volunteer-coverage/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('volunteer-coverage computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.deficit,1);assert.match(r.html,/Đón khách/);})(r);assert.ok(r.files.length>0);});
test('volunteer-coverage rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.positions[0].needed=-1;})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('volunteer-coverage handles boundary cases and domain constraints',function(){const v=defaults();v.positions[0].names='An,An,Bình';assert.equal(compute(v).deficit,1);v.positions[0].names='An,Bình,Chi,Dũng';assert.equal(compute(v).deficit,0);assert.match(compute(v).summary,/1 đăng ký dư/);});
