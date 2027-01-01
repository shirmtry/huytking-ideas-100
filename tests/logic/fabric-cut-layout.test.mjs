import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/fabric-cut-layout/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('fabric-cut-layout computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.layout.length,4);assert.equal(r.length,94);assert.ok(r.layout.filter(x=>x.name==='Thân').every(x=>!x.rotated));})(r);assert.ok(r.files.length>0);});
test('fabric-cut-layout rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.fabric=10;})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('fabric-cut-layout handles boundary cases and domain constraints',function(){const v=defaults(),r=compute(v);for(let i=0;i<r.layout.length;i++)for(let j=i+1;j<r.layout.length;j++){const a=r.layout[i],b=r.layout[j];assert.ok(!(a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height));}v.fabric=60;v.pieces=[{name:'Khóa sợi',width:70,height:40,qty:1,grain:true}];assert.throws(()=>compute(v));v.pieces[0].grain=false;assert.equal(compute(v).layout[0].rotated,true);});

test('fabric-cut-layout SVG preserves centimeter dimensions',()=>{const r=compute(defaults());assert.match(r.files.find(f=>f.name.endsWith('.svg')).content, /width="[0-9.]+cm"/);});
