import test from 'node:test';
import assert from 'node:assert/strict';
import {redactJSON} from '../../tools/json-redaction-desk/core.mjs';
test('JSON redaction expands wildcards and removes array entries in reverse order',()=>{const r=redactJSON('{"users":[{"email":"a"},{"email":"b"}],"safe":1}','users.*.email','Che','X');assert.deepEqual(r.data,{users:[{email:'X'},{email:'X'}],safe:1});assert.equal(r.changed.length,2);assert.deepEqual(redactJSON('{"a":[1,2,3]}','a.*','Xóa').data,{a:[]});assert.throws(()=>redactJSON('{}','__proto__.x','Che'),/đặc biệt/);});


test('JSON redaction resolves multiple array paths against original indexes and deduplicates',()=>{assert.deepEqual(redactJSON('{"a":["A","B","C","D"]}','a[0]\na[1]','Xóa').data,{a:['C','D']});const result=redactJSON('{"users":[{"phone":"a"},{"phone":"b"}]}','users.*.phone\nusers[0].phone','Che');assert.equal(result.changed.length,2);assert.deepEqual(result.data.users,[{phone:'[REDACTED]'},{phone:'[REDACTED]'}]);for(const path of ['a[wrong]','a..b','constructor.x','a.__proto__.x','a.prototype.x'])assert.throws(()=>redactJSON('{"a":{}}',path,'Che'));assert.equal({}.x,undefined);});
