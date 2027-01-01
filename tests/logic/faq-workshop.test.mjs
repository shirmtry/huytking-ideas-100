import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeRecord,validateState,safeEvidence,jsonLD,exportHTML} from '../../tools/faq-workshop/core.mjs';
const record={id:'one',group:'Giao hàng',question:'Mất bao lâu?',answer:'Từ 2 đến 3 ngày.',evidence:'https://example.com/shipping?a=1&b=2'};
const state={version:1,tool:'faq-workshop',records:[record]};
test('FAQ JSON-LD preserves question answer and citation',()=>{const ld=JSON.parse(jsonLD([record]));assert.equal(ld['@type'],'FAQPage');assert.equal(ld.mainEntity[0].acceptedAnswer.text,record.answer);assert.equal(ld.mainEntity[0].citation,record.evidence);});
test('FAQ rejects unsafe evidence protocols credentials and missing question',()=>{for(const value of ['javascript:alert(1)','data:text/html,hi','https://name:secret@example.com','no-url'])assert.throws(()=>safeEvidence(value));assert.equal(safeEvidence(''),'');assert.throws(()=>normalizeRecord({...record,question:''}),/Câu hỏi/);});
test('FAQ escapes HTML and closing script sequences without changing JSON data',()=>{const r={...record,question:'<b>Hỏi</b>',answer:'</script><script>alert(1)</script>'};const html=exportHTML([r]),ld=jsonLD([r]);assert.ok(!html.includes('<b>Hỏi</b>'));assert.ok(!ld.includes('</script>'));assert.equal(JSON.parse(ld).mainEntity[0].acceptedAnswer.text,r.answer);assert.equal((html.match(/<script/g)||[]).length,1);});
test('FAQ backup validation rejects wrong schema and duplicate IDs',()=>{assert.equal(validateState(state).records.length,1);assert.throws(()=>validateState({...state,records:[record,record]}),/trùng/);assert.throws(()=>validateState({...state,version:2}),/định dạng/);});


import {text,MAX_BACKUP_BYTES} from '../../tools/faq-workshop/core.mjs';
test('faq-workshop maximum documented Unicode payload round trips below import limit',()=>{const u=String.fromCharCode(7871);const maximum={version:1,tool:'faq-workshop',records:Array.from({length:200},(_,index)=>({id:'f-'+index,group:u.repeat(120),question:u.repeat(300),answer:u.repeat(8000),evidence:'https://example.com/'+ 'a'.repeat(1900)}))};const serialized=JSON.stringify(validateState(maximum),null,2);assert.ok(Buffer.byteLength(serialized,'utf8')<MAX_BACKUP_BYTES);assert.deepEqual(validateState(JSON.parse(serialized)),validateState(maximum));});
test('faq-workshop rejects invalid Unicode and non-printing controls without rejecting multiline content',()=>{assert.throws(()=>text('A'+String.fromCharCode(0)+'B','Text'),/Unicode/);assert.throws(()=>text('A'+String.fromCharCode(0xd800),'Text'),/Unicode/);assert.equal(text('A'+String.fromCharCode(10)+'B','Text'),'A'+String.fromCharCode(10)+'B');});
