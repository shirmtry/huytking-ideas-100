import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeEntry,normalizeProject,createProject,reorder,groupByScene} from '../../tools/continuity-notebook/core.mjs';
const entry={id:'a',scene:'01',take:'2',costume:'Áo xanh',props:'Ly bên trái',notes:'Giữ tóc',photo:'data:image/png;base64,iVBORw0KGgo='};
test('continuity validates and preserves a reference image and all continuity notes',()=>{assert.deepEqual(normalizeEntry(entry),entry);});
test('continuity rejects missing scene and unsafe image sources',()=>{assert.throws(()=>normalizeEntry({...entry,scene:' '}),/Cần nhập/);assert.throws(()=>normalizeEntry({...entry,photo:'javascript:alert(1)'}),/Ảnh tham chiếu/);});
test('continuity groups scenes safely including special object keys',()=>{const result=groupByScene([entry,{...entry,id:'b',scene:'__proto__'}]);assert.equal(result['01'][0].props,'Ly bên trái');assert.equal(result['__proto__'][0].id,'b');});

test('continuity-notebook backup validation rejects duplicate IDs and unsupported schemas',()=>{const state=createProject();assert.deepEqual(normalizeProject({...state,entries:[entry]}).entries,[entry]);assert.throws(()=>normalizeProject({...state,entries:[entry,entry]}),/trùng/);assert.throws(()=>normalizeProject({...state,version:2}),/định dạng/);assert.throws(()=>normalizeProject({...state,title:' '}),/Cần nhập/);});
test('continuity-notebook accepts leap days and rejects impossible calendar dates',()=>{const state=createProject();assert.equal(normalizeProject({...state,date:'2028-02-29'}).date,'2028-02-29');for(const date of ['2027-02-29','2027-02-30','2027-99-99','2027-04-31']) assert.throws(()=>normalizeProject({...state,date}),/Ngày quay/);});
const largePhoto='data:image/png;base64,'+'A'.repeat(2_099_976);
function photoProject(note) { return {...createProject(),entries:Array.from({length:9},(_,index)=>({...entry,id:String(index),photo:largePhoto,costume:note.repeat(2000),props:note.repeat(2000),notes:note.repeat(2000)}))}; }
test('continuity near-budget image backup exports and restores within the import byte limit',()=>{const state=normalizeProject(photoProject('a'));const backup=JSON.stringify(state,null,2);const bytes=new TextEncoder().encode(backup).byteLength;assert.ok(bytes>18_900_000 && bytes<=19_000_000);const restored=normalizeProject(JSON.parse(backup));assert.equal(restored.entries.length,9);assert.equal(restored.entries[8].photo,largePhoto);});
test('continuity rejects images plus Unicode notes that exceed the UTF-8 backup budget',()=>{const candidate=photoProject('ế');const backup=JSON.stringify(candidate,null,2);assert.ok(backup.length<19_000_000);assert.ok(new TextEncoder().encode(backup).byteLength>19_000_000);assert.throws(()=>normalizeProject(candidate),/vượt quá 19 MB/);});
