import test from 'node:test';
import assert from 'node:assert/strict';
import {gridCSS} from '../../tools/css-grid-blueprint/core.mjs';
test('Grid areas form rectangles and refuse overlap and overflow',()=>{const v={columns:3,rows:2,gap:8,areas:[{name:'a',col:1,row:1,width:2,height:2}]};const r=gridCSS(v);assert.deepEqual(r.matrix,[['a','a','.'],['a','a','.']]);assert.match(r.css,/gap: 8px/);assert.throws(()=>gridCSS({...v,areas:[...v.areas,{name:'b',col:2,row:1,width:1,height:1}]}),/chồng/);assert.throws(()=>gridCSS({...v,areas:[{name:'a',col:3,row:1,width:2,height:1}]}),/vượt/);});


test('CSS Grid dimensions and area geometry require whole cells',()=>{const v={columns:3,rows:2,gap:8,areas:[{name:'a',col:1,row:1,width:1,height:1}]};assert.throws(()=>gridCSS({...v,columns:2.5}),/nguyên/);assert.throws(()=>gridCSS({...v,areas:[{...v.areas[0],width:1.5}]}),/nguyên/);assert.throws(()=>gridCSS({...v,areas:[...v.areas,{...v.areas[0]}]}),/duy nhất/);});
