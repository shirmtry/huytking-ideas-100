import {escapeHTML as e,csv} from '../_shared/helpers.mjs';
function number(v,min=0,max=1000000,label='Giá trị'){const x=Number(v);if(v===''||!Number.isFinite(x)||x<min||x>max)throw Error(label+': cần số từ '+min+' đến '+max);return x;}
function whole(v,min=0,max=1000,label='Số lượng'){const x=number(v,min,max,label);if(!Number.isInteger(x))throw Error(label+': cần số nguyên');return x;}
function list(v,label='Danh sách'){if(!Array.isArray(v)||v.length>500)throw Error(label+': cần danh sách tối đa 500 mục');return v;}
function text(v,label='Nội dung',max=10000){if(typeof v!=='string'||!v.trim()||v.length>max)throw Error(label+': cần văn bản (tối đa '+max+' ký tự)');return v.trim();}
function words(v){return String(v||'').split(/[,;\n]/).map(x=>x.trim()).filter(Boolean);}
function fold(v){return String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase();}
function date(v){if(!/^\d{4}-\d{2}-\d{2}$/.test(String(v)))throw Error('Ngày cần định dạng YYYY-MM-DD');const t=Date.parse(v+'T00:00:00Z');if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==v)throw Error('Ngày không tồn tại');return t;}
function iso(t){return new Date(t).toISOString().slice(0,10);}
function instant(v){const s=String(v);if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:Z)?$/.test(s))throw Error('Mốc giờ cần YYYY-MM-DDTHH:mm');date(s.slice(0,10));const t=Date.parse(s.endsWith('Z')?s:s+'Z');if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,16)!==s.slice(0,16))throw Error('Mốc giờ không hợp lệ');return t;}
function table(heads,rows){return '<table><thead><tr>'+heads.map(x=>'<th scope="col">'+e(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+e(x??'')+'</td>').join('')+'</tr>').join('')+'</tbody></table>';}
function page(title,body){return '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(title)+'</title><style>body{font:16px/1.5 system-ui;max-width:1100px;margin:24px auto;padding:16px;color:#16363a}table{border-collapse:collapse;width:100%;font-size:14px}td,th{border:1px solid #bbc;padding:8px;text-align:left;overflow-wrap:anywhere}svg{max-width:100%;height:auto}article{border:1px solid #abc;border-radius:12px;padding:16px;margin:12px 0;break-inside:avoid}pre{white-space:pre-wrap;overflow-wrap:anywhere}@media print{button{display:none}}</style><h1>'+e(title)+'</h1>'+body+'</html>';}
function svg(w,h,body){return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'mm" height="'+h+'mm" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Sơ đồ kích thước"><style>text{font:5px sans-serif;fill:#153b42}.cut{fill:none;stroke:#143d45;stroke-width:.5}.fold{fill:none;stroke:#b5452d;stroke-width:.4;stroke-dasharray:3 2}</style>'+body+'</svg>';}
function file(name,content,type='text/plain;charset=utf-8'){return {name,content,type};}
function report(title,heads,rows,summary,extra=''){const html=page(title,'<p>'+e(summary)+'</p>'+extra+table(heads,rows));return {summary,text:summary+'\n'+rows.map(r=>r.join(' | ')).join('\n'),html,files:[file('ket-qua.csv',csv([heads,...rows]),'text/csv;charset=utf-8'),file('ket-qua.html',html,'text/html;charset=utf-8')]};}
function ical(events){const slash=String.fromCharCode(92),nl=String.fromCharCode(10),crlf=String.fromCharCode(13,10);const esc=s=>String(s).replaceAll(slash,slash+slash).replaceAll(nl,slash+'n').replaceAll(String.fromCharCode(13),'').replaceAll(',',slash+',').replaceAll(';',slash+';');const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//HUYTKING//Local Tools//VI','CALSCALE:GREGORIAN',...events.flatMap(x=>['BEGIN:VEVENT','UID:'+x.uid+'@huytking.local','DTSTAMP:20270101T000000Z','DTSTART'+(x.allDay?';VALUE=DATE':'')+':'+x.start,'DTEND'+(x.allDay?';VALUE=DATE':'')+':'+x.end,'SUMMARY:'+esc(x.title),'DESCRIPTION:'+esc(x.description||''),'END:VEVENT']),'END:VCALENDAR'];return lines.map(line=>{let result='',bytes=0;for(const ch of line){const b=new TextEncoder().encode(ch).length;if(bytes+b>73){result+=crlf+' ';bytes=1;}result+=ch;bytes+=b;}return result;}).join(crlf)+crlf;}
export function compute(v){const total=whole(v.tables,1,30),capacity=whole(v.capacity,1,30);const guests=list(v.guests).map((g,i)=>({...g,index:i,name:text(g.name),group:String(g.group||'').trim()||'Khách '+(i+1),table:whole(g.table,0,total)}));if(new Set(guests.map(g=>fold(g.name))).size!==guests.length)throw Error('Tên khách trùng; thêm mã phân biệt');const tables=Array.from({length:total},(_,i)=>({id:i+1,names:[]})),groups=Map.groupBy(guests,g=>g.group);const unseated=[];for(const group of [...groups.values()].sort((a,b)=>b.length-a.length)){const specified=[...new Set(group.map(g=>g.table).filter(Boolean))];if(specified.length>1)throw Error('Nhóm đi cùng phải ở một bàn');const target=specified.length?tables[specified[0]-1]:tables.find(t=>t.names.length+group.length<=capacity);if(!target||target.names.length+group.length>capacity){unseated.push(...group);continue;}for(const g of group){g.table=target.id;target.names.push(g.name);}}const query=fold(v.search||'');const body=tables.map(t=>'<article><h2>Bàn '+t.id+' · '+t.names.length+'/'+capacity+'</h2><ul>'+guests.filter(g=>t.names.includes(g.name)).map(g=>'<li'+(query&&fold(g.name).includes(query)?' style="background:#ffe6a6"':'')+'>'+e(g.name)+' ('+e(g.group)+')</li>').join('')+'</ul></article>').join('');const r=report('Xếp chỗ sự kiện',['Tên','Nhóm','Bàn'],guests.filter(g=>!query||fold(g.name).includes(query)).map(g=>[g.name,g.group,unseated.includes(g)?'Chưa có chỗ':g.table]),guests.length+' khách; '+unseated.length+' khách chưa có chỗ. Tự xếp ưu tiên nhóm lớn; kéo thẻ nhóm vào bàn hoặc sửa số bàn.',body);r.guests=guests;r.unseated=unseated;return r;}
export const spec={...{
  "id": "event-seating-desk",
  "title": "Xếp chỗ sự kiện",
  "description": "Kéo khách vào bàn, giữ nhóm đi cùng và in sơ đồ chỗ ngồi có tìm tên không dấu.",
  "live": true,
  "fields": [
    {
      "key": "tables",
      "label": "Số bàn",
      "type": "number",
      "value": 3,
      "min": 1,
      "max": 30
    },
    {
      "key": "capacity",
      "label": "Chỗ mỗi bàn",
      "type": "number",
      "value": 4,
      "min": 1,
      "max": 30
    },
    {
      "key": "search",
      "label": "Tìm tên không dấu",
      "type": "text",
      "value": ""
    },
    {
      "key": "guests",
      "label": "Khách mời",
      "type": "rows",
      "value": [
        {
          "name": "An",
          "group": "Gia đình A",
          "table": 0
        },
        {
          "name": "Bình",
          "group": "Gia đình A",
          "table": 0
        },
        {
          "name": "Châu",
          "group": "Bạn bè",
          "table": 0
        }
      ],
      "columns": [
        {
          "key": "name",
          "label": "Tên",
          "type": "text"
        },
        {
          "key": "group",
          "label": "Nhóm đi cùng",
          "type": "text"
        },
        {
          "key": "table",
          "label": "Bàn (0 = tự xếp)",
          "type": "number"
        }
      ]
    }
  ]
},run:compute,enhance:function({root,getValues,setValues}){const custom=root.querySelector('#custom');const draw=()=>{const v=getValues();let r;try{r=compute(v);}catch{return;}custom.replaceChildren();const p=document.createElement('p');p.textContent='Kéo một thẻ để chuyển cả nhóm sang bàn. Có thể chỉnh số bàn bằng bàn phím trong biểu mẫu.';custom.append(p);for(let t=1;t<=Number(v.tables);t++){const box=document.createElement('section');box.style.cssText='padding:12px;border:1px solid #689;border-radius:8px;margin:8px';box.textContent='Bàn '+t;box.dataset.table=t;box.addEventListener('dragover',ev=>ev.preventDefault());box.addEventListener('drop',ev=>{ev.preventDefault();const index=Number(ev.dataTransfer.getData('text/plain'));const next=getValues();if(!Number.isInteger(index)||!next.guests[index])return;const group=String(next.guests[index].group||'').trim();next.guests=next.guests.map((g,i)=>((group?String(g.group||'').trim()===group:i===index)?{...g,table:t}:g));setValues({guests:next.guests});draw();});for(const g of r.guests.filter(g=>g.table===t)){const b=document.createElement('button');b.type='button';b.draggable=true;b.textContent=g.name;b.style.margin='4px';b.addEventListener('dragstart',ev=>ev.dataTransfer.setData('text/plain',String(g.index)));box.append(b);}custom.append(box);}};draw();root.addEventListener('workbench:result',draw);}};
