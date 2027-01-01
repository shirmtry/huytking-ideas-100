import test from 'node:test';
import assert from 'node:assert/strict';
import {findStatuses} from '../../tools/http-status-cards/core.mjs';
test('HTTP cards search built-in guidance and include team supplied cards',()=>{assert.equal(findStatuses('429')[0].code,429);assert.match(findStatuses('429')[0].guide,/Retry-After/);assert.equal(findStatuses('teapot')[0].code,418);assert.equal(findStatuses('quy ước',[{code:499,title:'Quy ước nhóm',guide:'Tự xác nhận'}]).length,1);assert.throws(()=>findStatuses('',[{code:999,title:'x',guide:'y'}]),/khoảng/);});


test('HTTP team cards require integer code and meaningful title/guidance',()=>{for(const row of [{code:200.5,title:'x',guide:'y'},{code:200,title:'',guide:'y'},{code:200,title:'x',guide:''},{code:true,title:'x',guide:'y'}])assert.throws(()=>findStatuses('',[row]));assert.equal(findStatuses('no-match-xyz-7272').length,0);});
