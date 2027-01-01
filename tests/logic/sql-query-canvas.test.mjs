import test from 'node:test';
import assert from 'node:assert/strict';
import {buildSQL,spec} from '../../tools/sql-query-canvas/core.mjs';
const defaults=()=>Object.fromEntries(spec.fields.map(f=>[f.key,structuredClone(f.value)]));
test('SQL builder joins sample tables, groups totals, and quotes filter literals',()=>{const v=defaults();v.filterValue="O'Reilly";const sql=buildSQL(v);assert.match(sql,/LEFT JOIN "orders" ON "users"\."id" = "orders"\."user_id"/);assert.match(sql,/SUM\("orders"\."total"\)/);assert.ok(sql.includes("'O''Reilly'"));assert.match(sql,/GROUP BY "users"\."name"/);assert.throws(()=>buildSQL({...v,columns:[{column:'users.id; DROP TABLE users',aggregate:''}]}),/không hợp lệ/);assert.throws(()=>buildSQL({...v,groupBy:''}),/GROUP BY/);});


test('SQL refuses unsupported operators joins and fractional LIMIT',()=>{const v=defaults();assert.throws(()=>buildSQL({...v,operator:'OR 1=1 --'}),/Toán tử/);assert.throws(()=>buildSQL({...v,joins:[{table:'orders',type:'CROSS',left:'users.id',right:'orders.id'}]}),/JOIN/);assert.throws(()=>buildSQL({...v,joins:[...v.joins,...v.joins]}),/trùng/);assert.throws(()=>buildSQL({...v,limit:1.5}),/nguyên/);assert.throws(()=>buildSQL({...v,limit:true}),/khoảng/);assert.throws(()=>buildSQL({...v,columns:[{column:'users."name"',aggregate:''}]}),/không hợp lệ/);assert.ok(buildSQL({...v,filterValue:"x'; DELETE FROM users; --"}).includes("'x''; DELETE FROM users; --'"));});
