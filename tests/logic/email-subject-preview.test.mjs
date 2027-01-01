import test from 'node:test';
import assert from 'node:assert/strict';
import {characterCount,normalizeRecord,previewWidth,validateState} from '../../tools/email-subject-preview/core.mjs';
const record={id:'one',subject:'Ưu đãi ☕',preheader:'Mở thư để xem',notes:'Thử với nhóm A',selected:true};
const state={version:1,tool:'email-subject-preview',records:[record],width:375};
test('email counter counts Unicode code points including supplementary emoji',()=>{assert.equal(characterCount('A😀ế'),3);assert.equal(characterCount(''),0);});
test('email only supports the three documented simulator widths',()=>{assert.equal(previewWidth('600'),600);assert.equal(previewWidth(320),320);assert.throws(()=>previewWidth(599));assert.throws(()=>previewWidth('bad'));});
test('email preserves selection and notes while validating subject length',()=>{assert.equal(normalizeRecord(record).selected,true);assert.equal(normalizeRecord({...record,selected:'true'}).selected,false);assert.throws(()=>normalizeRecord({...record,subject:''}),/Tiêu đề/);assert.throws(()=>normalizeRecord({...record,subject:'x'.repeat(501)}),/500/);});
test('email backup rejects duplicate records and invalid simulation width',()=>{assert.deepEqual(validateState(state),state);assert.throws(()=>validateState({...state,width:10}));assert.throws(()=>validateState({...state,records:[record,record]}),/trùng/);});


import {text,MAX_BACKUP_BYTES} from '../../tools/email-subject-preview/core.mjs';
test('email-subject-preview maximum documented Unicode payload round trips below import limit',()=>{const u=String.fromCharCode(7871);const maximum={version:1,tool:'email-subject-preview',records:Array.from({length:200},(_,index)=>({id:'e-'+index,subject:u.repeat(500),preheader:u.repeat(1000),notes:u.repeat(4000),selected:true})),width:600};const serialized=JSON.stringify(validateState(maximum),null,2);assert.ok(Buffer.byteLength(serialized,'utf8')<MAX_BACKUP_BYTES);assert.deepEqual(validateState(JSON.parse(serialized)),validateState(maximum));});
test('email-subject-preview rejects invalid Unicode and non-printing controls without rejecting multiline content',()=>{assert.throws(()=>text('A'+String.fromCharCode(0)+'B','Text'),/Unicode/);assert.throws(()=>text('A'+String.fromCharCode(0xd800),'Text'),/Unicode/);assert.equal(text('A'+String.fromCharCode(10)+'B','Text'),'A'+String.fromCharCode(10)+'B');});
