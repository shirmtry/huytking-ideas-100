import test from 'node:test';
import assert from 'node:assert/strict';
import {compute,spec} from '../../tools/community-info-kiosk/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('community-info-kiosk computes verified example and export',()=>{const r=compute(defaults());(r=>{assert.equal(r.panels.length,2);assert.ok(!r.html.includes('<script'));assert.equal(r.files[0].name,'kiosk.html');})(r);assert.ok(r.files.length>0);});
test('community-info-kiosk rejects malformed inputs without mutating data',()=>{const v=defaults();(v=>{v.accent='red;url(bad)';})(v);const before=structuredClone(v);assert.throws(()=>compute(v));assert.deepEqual(v,before);});

test('community-info-kiosk handles boundary cases and domain constraints',function(){const v=defaults();v.panels[0].heading='<script>unsafe</script>';v.panels[0].direction='<img src=x onerror=alert(1)>';const r=compute(v);assert.ok(r.html.includes('&lt;script&gt;'));assert.ok(!r.html.includes('<script>'));assert.ok(!r.html.includes('<img'));});
