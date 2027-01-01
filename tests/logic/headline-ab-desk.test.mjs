import test from 'node:test';
import assert from 'node:assert/strict';
import {validateExperiment,validateData,ctr,exportCSV} from '../../tools/headline-ab-desk/core.mjs';
const row={id:'ab-1',title:'Bản tin',hypothesis:'Nêu lợi ích rõ hơn',aTitle:'Đọc ngay',bTitle:'Tiết kiệm 10 phút',aViews:100,aClicks:5,bViews:200,bClicks:20,decision:'B',reason:'Thử thêm ở kênh khác'};
test('headline CTR uses separate impression denominators and distinguishes no data',()=>{assert.equal(ctr(100,5),5);assert.equal(ctr(200,20),10);assert.equal(ctr(0,0),null);assert.equal(validateExperiment({...row,aViews:'100'}).aViews,100);});
test('headline validation rejects impossible counts, decimals and duplicate imports',()=>{for(const change of [{aClicks:101},{aViews:-1},{bClicks:1.5},{bViews:''},{aViews:null},{bClicks:true},{decision:'winner'},{hypothesis:''}])assert.throws(()=>validateExperiment({...row,...change}));assert.throws(()=>validateData([row,row]),/trùng/);});
test('headline CSV preserves multiline notes and neutralizes spreadsheet formulas',()=>{const output=exportCSV([{...row,title:'=1+1',reason:'A,"B"\nC'}]);assert.ok(output.startsWith('\uFEFF'));assert.ok(output.includes('"\'=1+1"'));assert.ok(output.includes('"A,""B""\nC"'));assert.ok(output.includes('"10"'));});
