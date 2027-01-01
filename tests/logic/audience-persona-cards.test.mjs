import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeRecord,validateState,personaHTML} from '../../tools/audience-persona-cards/core.mjs';
const record={id:'one',name:'  Người mua mới ',needs:'Hiểu sản phẩm',barriers:'Thiếu bằng chứng',context:'Đọc trên điện thoại',assumptions:'Cần phỏng vấn 5 người'};
const state={version:1,tool:'audience-persona-cards',records:[record]};
test('persona keeps all research fields and trims the name',()=>{assert.equal(normalizeRecord(record).name,'Người mua mới');assert.equal(validateState(state).records[0].assumptions,record.assumptions);});
test('persona rejects missing research fields and overlong names',()=>{assert.throws(()=>normalizeRecord({...record,needs:' '}),/Nhu cầu/);assert.throws(()=>normalizeRecord({...record,name:'x'.repeat(121)}),/Tên chân dung/);});
test('persona import rejects duplicate IDs, wrong tool and excessive records',()=>{assert.throws(()=>validateState({...state,records:[record,record]}),/trùng/);assert.throws(()=>validateState({...state,tool:'other'}),/định dạng/);assert.throws(()=>validateState({...state,records:Array(201).fill(record)}),/200/);});
test('printable persona treats user markup as text',()=>{const html=personaHTML({...record,name:'<img src=x onerror=alert(1)>',needs:'A & B'});assert.ok(!html.includes('<img'));assert.ok(html.includes('&lt;img'));assert.ok(html.includes('A &amp; B'));});


import {text,MAX_BACKUP_BYTES} from '../../tools/audience-persona-cards/core.mjs';
test('audience-persona-cards maximum documented Unicode payload round trips below import limit',()=>{const u=String.fromCharCode(7871);const maximum={version:1,tool:'audience-persona-cards',records:Array.from({length:200},(_,index)=>({id:'p-'+index,name:u.repeat(120),needs:u.repeat(4000),barriers:u.repeat(4000),context:u.repeat(4000),assumptions:u.repeat(4000)}))};const serialized=JSON.stringify(validateState(maximum),null,2);assert.ok(Buffer.byteLength(serialized,'utf8')<MAX_BACKUP_BYTES);assert.deepEqual(validateState(JSON.parse(serialized)),validateState(maximum));});
test('audience-persona-cards rejects invalid Unicode and non-printing controls without rejecting multiline content',()=>{assert.throws(()=>text('A'+String.fromCharCode(0)+'B','Text'),/Unicode/);assert.throws(()=>text('A'+String.fromCharCode(0xd800),'Text'),/Unicode/);assert.equal(text('A'+String.fromCharCode(10)+'B','Text'),'A'+String.fromCharCode(10)+'B');});
