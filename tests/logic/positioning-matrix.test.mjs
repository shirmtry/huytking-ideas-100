import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeRecord,pointPosition,validateState} from '../../tools/positioning-matrix/core.mjs';
const record={id:'one',name:'Lựa chọn A',x:0,y:0,benefit:'Dễ triển khai',evidence:'Dùng thử với 3 nhóm'};
const state={version:1,tool:'positioning-matrix',records:[record],axisX:'Giá trị',axisY:'Khác biệt'};
test('matrix maps center and extremes to plot coordinates with Y increasing upward',()=>{assert.deepEqual(pointPosition(record),{left:50,top:50});assert.deepEqual(pointPosition({...record,x:-100,y:100}),{left:5,top:5});assert.deepEqual(pointPosition({...record,x:100,y:-100}),{left:95,top:95});});
test('matrix rejects invalid or absent coordinates instead of clamping',()=>{for(const x of ['',null,undefined,101,-101,'NaN',Infinity,true])assert.throws(()=>normalizeRecord({...record,x}));assert.equal(normalizeRecord({...record,x:'12.5'}).x,12.5);});
test('matrix requires named axes and evidence on import',()=>{assert.equal(validateState(state).axisX,'Giá trị');assert.throws(()=>validateState({...state,axisX:''}),/Tên trục X/);assert.throws(()=>normalizeRecord({...record,evidence:''}),/Bằng chứng/);});
test('matrix does not accept duplicate records or foreign backups',()=>{assert.throws(()=>validateState({...state,records:[record,record]}),/trùng/);assert.throws(()=>validateState({...state,tool:'faq-workshop'}),/định dạng/);});


import {text,MAX_BACKUP_BYTES} from '../../tools/positioning-matrix/core.mjs';
test('positioning-matrix maximum documented Unicode payload round trips below import limit',()=>{const u=String.fromCharCode(7871);const maximum={version:1,tool:'positioning-matrix',records:Array.from({length:100},(_,index)=>({id:'m-'+index,name:u.repeat(120),x:100,y:-100,benefit:u.repeat(4000),evidence:u.repeat(4000)})),axisX:u.repeat(80),axisY:u.repeat(80)};const serialized=JSON.stringify(validateState(maximum),null,2);assert.ok(Buffer.byteLength(serialized,'utf8')<MAX_BACKUP_BYTES);assert.deepEqual(validateState(JSON.parse(serialized)),validateState(maximum));});
test('positioning-matrix rejects invalid Unicode and non-printing controls without rejecting multiline content',()=>{assert.throws(()=>text('A'+String.fromCharCode(0)+'B','Text'),/Unicode/);assert.throws(()=>text('A'+String.fromCharCode(0xd800),'Text'),/Unicode/);assert.equal(text('A'+String.fromCharCode(10)+'B','Text'),'A'+String.fromCharCode(10)+'B');});
