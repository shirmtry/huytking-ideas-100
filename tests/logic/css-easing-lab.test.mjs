import test from 'node:test';
import assert from 'node:assert/strict';
import {easing} from '../../tools/css-easing-lab/core.mjs';
test('Bezier output allows overshoot Y, bounds X, and respects reduced motion choice',()=>{const r=easing({x1:.2,y1:-.5,x2:.8,y2:1.5,duration:800,reduced:true});assert.equal(r.curve,'cubic-bezier(0.2, -0.5, 0.8, 1.5)');assert.match(r.css,/prefers-reduced-motion/);assert.ok(!easing({x1:0,y1:0,x2:1,y2:1,duration:1000,reduced:false}).css.includes('prefers-reduced-motion'));assert.throws(()=>easing({x1:1.2,y1:0,x2:1,y2:1,duration:1000}),/x1/);});


test('Bezier controls reject nonnumeric coercions from imported state',()=>{for(const x1 of [true,' ',null,[]])assert.throws(()=>easing({x1,y1:0,x2:1,y2:1,duration:1000}),/khoảng/);});
