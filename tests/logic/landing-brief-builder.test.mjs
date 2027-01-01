import test from 'node:test';
import assert from 'node:assert/strict';
import {validateBrief,exportHTML} from '../../tools/landing-brief-builder/core.mjs';
const brief={title:'Dự án',audience:'Người viết',problem:'Khó bàn giao',solution:'Một brief rõ',evidence:'Phỏng vấn nhóm',cta:'Xem thử',ctaUrl:'https://example.com/demo'};
test('landing brief trims required sections and accepts an optional destination',()=>{assert.equal(validateBrief({...brief,title:'  Dự án  '}).title,'Dự án');assert.equal(validateBrief({...brief,ctaUrl:''}).ctaUrl,'');});
test('landing brief rejects missing evidence, unsafe links and oversized content',()=>{for(const change of [{evidence:''},{ctaUrl:'javascript:alert(1)'},{ctaUrl:'https://user:pass@example.com/'},{title:'x'.repeat(161)}])assert.throws(()=>validateBrief({...brief,...change}));});
test('landing HTML exports all sections as escaped user content',()=>{const html=exportHTML({...brief,title:'<img src=x onerror=alert(1)>',evidence:'A & B\nNguồn gốc'});assert.ok(html.includes('&lt;img'));assert.ok(!html.includes('<img'));assert.ok(html.includes('A &amp; B\nNguồn gốc'));for(const part of ['Đối tượng','Vấn đề','Giải pháp và lợi ích','Bằng chứng và nguồn','Lời kêu gọi hành động'])assert.ok(html.includes(part));});
