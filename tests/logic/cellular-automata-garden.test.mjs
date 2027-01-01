import test from 'node:test';
import assert from 'node:assert/strict';
import * as m from '../../tools/cellular-automata-garden/core.mjs';
const defaults=Object.fromEntries(m.spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('default example produces downloadable output',()=>{const r=m.spec.run(defaults);assert.ok(r.summary);assert.ok(r.text);assert.ok(r.files.length);for(const file of r.files){assert.ok(file.name);assert.ok(file.content);}});
test('blinker oscillates and generations remain reproducible',()=>{const v={grid:'.....\n..#..\n..#..\n..#..\n.....',rule:'B3/S23',generation:1,wrap:false};assert.equal(m.life(v).text,'.....\n.....\n.###.\n.....\n.....');assert.equal(m.life({...v,generation:2}).text,v.grid);assert.equal(m.life({...v,grid:'..\n..',generation:10}).population,0);assert.throws(()=>m.life({...v,rule:'bad'}),/Quy tắc/);assert.throws(()=>m.life({...v,grid:'..\n#'}),/Lưới/);});


test('a stable block remains unchanged and birth-at-zero rule fills empty cells',()=>{const grid='......\n..##..\n..##..\n......';assert.equal(m.life({grid,rule:'B3/S23',generation:50,wrap:false}).text,grid);assert.equal(m.life({grid:'..\n..',rule:'B0/S',generation:1,wrap:false}).population,4);});
