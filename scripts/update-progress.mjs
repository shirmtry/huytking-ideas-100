import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises';
import { ideas } from '../data/ideas.mjs';
import { isReleased, integratedTools } from '../src/model.mjs';
const releases=JSON.parse(await readFile('data/completed.json','utf8')).filter(isReleased);
const done=new Map(releases.map(item=>[item.slug,item]));
const initial=new Set(['huytking-subtitle-studio','huytking-shot-planner','teleprompter-desk','broll-checklist','interview-cue-cards','huytking-utm-builder']);
const count=ideas.filter(idea=>done.has(idea.slug)).length;
const rows=ideas.filter(idea=>!initial.has(idea.slug));
let inventory='85 thư mục ý tưởng đã khảo sát';
try { inventory=(await readdir(process.env.IDEAS_SOURCE||'D:/github-100',{withFileTypes:true})).filter(e=>e.isDirectory()&&!e.name.startsWith('_')).length+' thư mục ý tưởng thực tế'; } catch {}
const batches=Array.from({length:8},(_,i)=>rows.slice(i*12,i===7?undefined:(i+1)*12));
const batchOf=new Map(batches.flatMap((batch,i)=>batch.map(idea=>[idea.slug,i+1])));
const priority=i=>Number(i.id.slice(5))<=20?'P0':Number(i.id.slice(5))<=80?'P1':'P2';
const deps=i=>/calendar|timezone/.test(i.slug)?'Date / Intl / ICS':/svg|grid|geometry|sprite/.test(i.slug)?'DOM / SVG':'ES modules / DOM / localStorage';
await mkdir('docs',{recursive:true});
await writeFile('docs/backlog.md',[
'# Backlog 94 ý tưởng còn lại','','**'+count+'/100 đã xong · '+(100-count)+' còn lại.** Chỉ đánh dấu sau xác minh CI, Pages và HTTP trong data/completed.json.','',
'## Đối chiếu nguồn','',
'- Checkout: D:/HUYTKING-OPEN-LABS/ideas-100; data/ideas.mjs và IDEAS.md giữ đủ 100 ID duy nhất.',
'- D:/github-100: '+inventory+'; _generator/apps/a01.mjs…a08.mjs chứa 87 spec. Thiếu thư mục tinh-bmi và tinh-nhu-cau-nuoc.',
'- Nguồn này là danh sách tiện ích khác, không có mapping 1:1 sang 100 brief của repo. Giữ nguyên danh sách chuẩn của repo.',
'- Sáu ý tưởng ban đầu đã xong: IDEA-001, 002, 003, 005, 006, 011. Bốn tool tích hợp được giữ nguyên.',
'- Giữ cả 94 mục ban đầu trong bảng sau mỗi lần phát hành để có lịch sử đối chiếu.','',
'## Thứ tự batch','',...batches.map((b,i)=>'- Batch '+(i+1)+': '+b.length+' ý tưởng; '+b.map(x=>x.id).join(', ')+'.'),'',
'## Bảng triển khai','','| ID | Tên | Slug / loại tool | Ưu tiên | Effort | Phụ thuộc | Batch | Trạng thái |','| --- | --- | --- | --- | --- | --- | --- | --- |',
...rows.map(i=>'| '+[i.id,i.title,i.slug+' / '+i.category,priority(i),i.effort,deps(i),batchOf.get(i.slug),done.has(i.slug)?'Đã xác minh':Object.hasOwn(integratedTools,i.slug)?'Đang xây':'Hàng chờ'].join(' | ')+' |'),''
].join('\n'));
const marker=['<!-- progress:start -->','**'+count+'/100 done · '+(100-count)+' còn lại.** Chỉ tính 100 brief trong đợt này.','','[Backlog và batch triển khai](docs/backlog.md) · [Bằng chứng phát hành](data/completed.json)','','| ID | Công cụ đã xác minh | Bản chạy |','| --- | --- | --- |',...ideas.filter(i=>done.has(i.slug)).map(i=>'| '+i.id+' | '+i.title+' | [Mở công cụ]('+done.get(i.slug).website+') |'),'<!-- progress:end -->'].join('\n');
let readme=await readFile('README.md','utf8');
if(readme.includes('<!-- progress:start -->')) readme=readme.replace(/<!-- progress:start -->[\s\S]*?<!-- progress:end -->/u,marker);
else {const end=readme.indexOf('\n');readme=readme.slice(0,end+1)+'\n'+marker+'\n'+readme.slice(end+1);}
await writeFile('README.md',readme);
console.log('Progress: '+count+'/100; '+rows.length+' original pending briefs.');
