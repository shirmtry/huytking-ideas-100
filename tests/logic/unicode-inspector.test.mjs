import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/unicode-inspector/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('unicode-inspector computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.hidden,1);assert.ok(r.forms.NFC.includes('é'));assert.ok(r.text.includes('U+200B'));})(r);assert.ok(r.files.length>0);});
test('unicode-inspector rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.normalization='bad';})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('unicode-inspector handles boundary cases and domain constraints',function(){const v=defaults();v.input='😀e\u0301';const r=compute(v);assert.match(r.text,/U\+1F600/);assert.equal(r.forms.NFC,'😀é');assert.match(r.text,/4 UTF-16/);});
