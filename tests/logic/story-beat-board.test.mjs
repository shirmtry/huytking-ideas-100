import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeEntry,normalizeProject,createProject,reorder,timeline} from '../../tools/story-beat-board/core.mjs';
const entry={id:'a',title:'Mở màn',stage:'opening',duration:15,notes:'Giới thiệu'};
test('story calculates cumulative positions and precise duration proportions',()=>{const result=timeline([entry,{...entry,id:'b',duration:45}]);assert.equal(result.total,60);assert.deepEqual(result.segments.map(e=>[e.start,e.end,e.percent]),[[0,15,25],[15,60,75]]);assert.equal(timeline([]).total,0);});
test('story validates duration and stage rather than coercing invalid data',()=>{assert.throws(()=>normalizeEntry({...entry,duration:0}),/Thời lượng/);assert.throws(()=>normalizeEntry({...entry,duration:Infinity}),/Thời lượng/);assert.throws(()=>normalizeEntry({...entry,stage:'unknown'}),/Vai trò/);});
test('story moves beats within boundaries without mutating input',()=>{const items=[entry,{...entry,id:'b'}];assert.deepEqual(reorder(items,'b',-1).map(e=>e.id),['b','a']);assert.deepEqual(items.map(e=>e.id),['a','b']);assert.deepEqual(reorder(items,'a',-1),items);});

test('story-beat-board backup validation rejects duplicate IDs and unsupported schemas',()=>{const state=createProject();assert.deepEqual(normalizeProject({...state,entries:[entry]}).entries,[entry]);assert.throws(()=>normalizeProject({...state,entries:[entry,entry]}),/trùng/);assert.throws(()=>normalizeProject({...state,version:2}),/định dạng/);assert.throws(()=>normalizeProject({...state,title:' '}),/Cần nhập/);});
test('story-beat-board accepts leap days and rejects impossible calendar dates',()=>{const state=createProject();assert.equal(normalizeProject({...state,date:'2028-02-29'}).date,'2028-02-29');for(const date of ['2027-02-29','2027-02-30','2027-99-99','2027-04-31']) assert.throws(()=>normalizeProject({...state,date}),/Ngày quay/);});
