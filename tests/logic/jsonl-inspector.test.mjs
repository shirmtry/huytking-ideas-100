import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectJSONL} from '../../tools/jsonl-inspector/core.mjs';
test('JSONL diagnostics retain line numbers while filtering valid nested records',()=>{const r=inspectJSONL('{"a":{"s":"ok"},"id":1}\nnot-json\n\n{"a":{"s":"bad"},"id":2}\n{"id":3}','a.s','ok',10);assert.equal(r.valid.length,3);assert.equal(r.errors[0].line,2);assert.deepEqual(r.selected.map(r=>r.data.id),[1]);assert.equal(r.fields.id,3);assert.throws(()=>inspectJSONL('{}','','',0),/khoảng/);});


test('JSONL filters existing fields only and retains scalar records and source order',()=>{const r=inspectJSONL('{"status":"undefined","id":1}\n{"id":2}\nnull\n3\n"text"\n{"status":"undefined","id":4}','status','undefined',1);assert.equal(r.valid.length,6);assert.deepEqual(r.selected.map(x=>x.data.id),[1]);assert.equal(inspectJSONL('{"id":2}','status','undefined',10).selected.length,0);assert.throws(()=>inspectJSONL('{}','','',1.5),/nguyên/);assert.throws(()=>inspectJSONL('{}','','',' '),/khoảng/);});
