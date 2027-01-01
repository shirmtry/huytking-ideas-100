import test from 'node:test';
import assert from 'node:assert/strict';
import {buildCards,spec} from '../../tools/testimonial-cards/core.mjs';
test('testimonial cards require consent and escape supplied quotations',()=>{const row=structuredClone(spec.fields[0].value[0]);assert.throws(()=>buildCards([{...row,consent:false}]),/đồng ý/);const html=buildCards([{...row,quote:'<script>alert(1)</script>'}]);assert.match(html,/&lt;script&gt;/);assert.ok(!html.includes('<script>'));assert.throws(()=>buildCards([{...row,source:'javascript:alert(1)'}]),/HTTP/);});


test('Testimonial dates must be real calendar dates including leap rules',()=>{const row=structuredClone(spec.fields[0].value[0]);assert.throws(()=>buildCards([{...row,date:'2027-02-29'}]),/Ngày/);assert.throws(()=>buildCards([{...row,date:'2027-02-30'}]),/Ngày/);assert.ok(buildCards([{...row,date:'2028-02-29'}]).includes('2028-02-29'));});
