import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeEntry,normalizeProject,createProject,reorder,timecodeToFrames,exportCSV} from '../../tools/take-logbook/core.mjs';
const entry={id:'a',scene:'01',take:'2',timecode:'01:02:03:23',fps:24,approved:true,picture:'Nét tốt',audio:'Ồn',notes:'Chọn hình'};
test('take validates frames against FPS and calculates total frames',()=>{assert.equal(timecodeToFrames(entry.timecode,24),89375);assert.throws(()=>timecodeToFrames('00:00:00:24',24),/Timecode/);assert.throws(()=>timecodeToFrames('00:60:00:00',25),/Timecode/);assert.throws(()=>timecodeToFrames('1:2',25),/Timecode/);});
test('take preserves approval and separate picture/audio notes',()=>{assert.deepEqual(normalizeEntry(entry),entry);assert.throws(()=>normalizeEntry({...entry,approved:'yes'}),/Trạng thái/);});
test('take CSV quotes commas, newlines and neutralizes spreadsheet formulas',()=>{const result=exportCSV([{...entry,scene:'=SUM(A1)',notes:'Một, hai\n"Ba"'}]);assert.ok(result.startsWith('\uFEFF'));assert.ok(result.includes(String.fromCharCode(39)+'=SUM(A1)'));assert.ok(result.includes('Một, hai\n""Ba""'));assert.ok(result.includes('Vấn đề tiếng'));});

test('take-logbook backup validation rejects duplicate IDs and unsupported schemas',()=>{const state=createProject();assert.deepEqual(normalizeProject({...state,entries:[entry]}).entries,[entry]);assert.throws(()=>normalizeProject({...state,entries:[entry,entry]}),/trùng/);assert.throws(()=>normalizeProject({...state,version:2}),/định dạng/);assert.throws(()=>normalizeProject({...state,title:' '}),/Cần nhập/);});
test('take-logbook accepts leap days and rejects impossible calendar dates',()=>{const state=createProject();assert.equal(normalizeProject({...state,date:'2028-02-29'}).date,'2028-02-29');for(const date of ['2027-02-29','2027-02-30','2027-99-99','2027-04-31']) assert.throws(()=>normalizeProject({...state,date}),/Ngày quay/);});
