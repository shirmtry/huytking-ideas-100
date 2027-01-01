import test from 'node:test';
import assert from 'node:assert/strict';
import {convert} from '../../tools/yaml-json-bridge/core.mjs';
test('YAML 1.2 nested mappings aliases and scalar types roundtrip through JSON',()=>{const r=convert('base: &x\n  count: 2\n  enabled: true\ncopy: *x\ncode: "001"\ndate: 2027-01-01','YAML → JSON');assert.deepEqual(r.value.base,r.value.copy);assert.equal(r.value.code,'001');assert.equal(r.value.date,'2027-01-01');const back=convert(JSON.stringify(r.value),'JSON → YAML');assert.deepEqual(convert(back.text,'YAML → JSON').value,r.value);});
test('YAML conversion diagnoses duplicate keys and refuses values JSON cannot preserve',()=>{assert.throws(()=>convert('a: 1\na: 2','YAML → JSON'),/unique|line|key/i);assert.throws(()=>convert('a: .nan','YAML → JSON'),/NaN/);assert.throws(()=>convert('a: &a [*a]','YAML → JSON'),/vòng/);assert.throws(()=>convert('{','JSON → YAML'),/JSON/);});


test('YAML preserves 1.2 scalar rules and reports tags and keys JSON cannot represent',()=>{const value=convert('a: yes\nb: on\nc: false\nd: null\ne: "01"\nf: 01','YAML → JSON').value;assert.deepEqual(value,{a:'yes',b:'on',c:false,d:null,e:'01',f:1});assert.throws(()=>convert('value: !unknown x','YAML → JSON'),/Tag/);assert.throws(()=>convert('? [a, b]\n: x','YAML → JSON'),/Khóa/);assert.throws(()=>convert('1: a\n"1": b','YAML → JSON'),/Khóa/);assert.throws(()=>convert('value: .inf','YAML → JSON'),/Infinity/);assert.throws(()=>convert('1e400','JSON → YAML'),/Infinity/);assert.equal(convert('[]','JSON → YAML').value.length,0);});
