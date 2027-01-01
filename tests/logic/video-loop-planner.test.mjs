import test from 'node:test';
import assert from 'node:assert/strict';
import {validateLoop,validateData,compareLoop,exportCards} from '../../tools/video-loop-planner/core.mjs';
const row={id:'loop-1',title:'Mở quán',opening:'Bạn đã thử cà phê này chưa?',closing:'Đó là lý do bạn nên thử cà phê.',bridge:'Cắt động tác nâng cốc.'};
test('video loop compares Vietnamese words across the seam',()=>{const comparison=compareLoop(validateLoop(row));assert.equal(comparison.openingWords,7);assert.deepEqual(comparison.shared,['bạn','thử','cà','phê']);});
test('video loop rejects missing content, oversized text and duplicate IDs',()=>{assert.throws(()=>validateLoop({...row,opening:' '}),/Câu mở/);assert.throws(()=>validateLoop({...row,bridge:'x'.repeat(3001)}),/Ghi chú/);assert.throws(()=>validateData([row,row]),/trùng/);assert.throws(()=>validateData({}),/danh sách/);});
test('video loop exports readable cards with escaped user HTML',()=>{const html=exportCards([{...row,title:'<script>bad()</script>',opening:'A & B'}]);assert.ok(html.includes('&lt;script&gt;'));assert.ok(html.includes('A &amp; B'));assert.ok(html.includes('Điểm nối: kết → mở'));assert.ok(!html.includes('<script>'));});
