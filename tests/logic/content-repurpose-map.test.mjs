import test from 'node:test';
import assert from 'node:assert/strict';
import {repurpose} from '../../tools/content-repurpose-map/core.mjs';
test('repurposing maps distinct paragraphs and retains authored drafts',()=>{const rows=repurpose('Một\n\nHai',[{format:'Bài viết',status:'Ý tưởng'},{format:'Thư',status:'Có bản nháp',draft:'Bản đã sửa'},{format:'Carousel',status:'Đang viết'}]);assert.equal(rows[0].draft,'Một');assert.equal(rows[1].draft,'Bản đã sửa');assert.equal(rows[1].origin,2);assert.match(rows[2].draft,/Trang 3: Một/);assert.throws(()=>repurpose('',[]),/trống/);assert.throws(()=>repurpose('A',[{format:'Thư',status:'unknown'}]),/Trạng thái/);});


test('Repurposing rejects unsupported imported format and never overwrites authored text',()=>{assert.throws(()=>repurpose('Source',[{format:'Unknown',status:'Ý tưởng'}]),/Định dạng/);const r=repurpose('A\n\nB',[{format:'Thư',status:'Đã đăng',draft:'Bản tự viết'}]);assert.equal(r[0].draft,'Bản tự viết');});
