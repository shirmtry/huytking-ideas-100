import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeEntry,normalizeProject,createProject,reorder,groupCalls} from '../../tools/location-call-sheet/core.mjs';
const entry={id:'a',scene:'01',location:'Studio',people:'An, Bình',time:'09:00',duration:30,notes:'Tầng 2'};
test('call sheet groups sorted scenes by location and by each participant',()=>{const items=[entry,{...entry,id:'b',time:'08:30',people:'Bình, Bình'}];assert.deepEqual(groupCalls(items)[0][1].map(e=>e.id),['b','a']);const groups=new Map(groupCalls(items,'people'));assert.equal(groups.get('Bình').length,2);assert.equal(groups.get('An').length,1);});
test('call sheet validates appointment times and positive durations',()=>{assert.throws(()=>normalizeEntry({...entry,time:'24:00'}),/Giờ hẹn/);assert.throws(()=>normalizeEntry({...entry,duration:0}),/Thời lượng/);assert.throws(()=>normalizeEntry({...entry,people:' '}),/Cần nhập/);});
test('call sheet groups by exact appointment and rejects unknown group modes',()=>{assert.equal(groupCalls([entry],'time')[0][0],'09:00');assert.throws(()=>groupCalls([entry],'unknown'),/Kiểu nhóm/);});

test('location-call-sheet backup validation rejects duplicate IDs and unsupported schemas',()=>{const state=createProject();assert.deepEqual(normalizeProject({...state,entries:[entry]}).entries,[entry]);assert.throws(()=>normalizeProject({...state,entries:[entry,entry]}),/trùng/);assert.throws(()=>normalizeProject({...state,version:2}),/định dạng/);assert.throws(()=>normalizeProject({...state,title:' '}),/Cần nhập/);});
test('location-call-sheet accepts leap days and rejects impossible calendar dates',()=>{const state=createProject();assert.equal(normalizeProject({...state,date:'2028-02-29'}).date,'2028-02-29');for(const date of ['2027-02-29','2027-02-30','2027-99-99','2027-04-31']) assert.throws(()=>normalizeProject({...state,date}),/Ngày quay/);});
