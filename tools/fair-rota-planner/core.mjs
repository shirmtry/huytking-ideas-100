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
export function compute(v){const members=list(v.members).map(m=>({name:text(m.name),available:words(m.available),max:whole(m.max,0,100),count:0}));if(new Set(members.map(m=>m.name)).size!==members.length)throw Error('Tên thành viên trùng');const shifts=list(v.shifts).map(s=>({id:text(s.id),needed:whole(s.needed,1,100),assigned:[]}));if(new Set(shifts.map(s=>s.id)).size!==shifts.length)throw Error('Mã ca trùng');for(const o of list(v.overrides)){const s=shifts.find(x=>x.id===o.shift),m=members.find(x=>x.name===o.name);if(!s||!m||!m.available.includes(s.id)||m.count>=m.max||s.assigned.length>=s.needed||s.assigned.includes(m.name))throw Error('Gán tay không hợp lệ hoặc vượt ràng buộc');s.assigned.push(m.name);m.count++;}const ordered=shifts.slice().sort((a,b)=>members.filter(m=>m.available.includes(a.id)).length-members.filter(m=>m.available.includes(b.id)).length);for(const s of ordered){while(s.assigned.length<s.needed){const m=members.filter(m=>m.available.includes(s.id)&&m.count<m.max&&!s.assigned.includes(m.name)).sort((a,b)=>a.count-b.count||a.name.localeCompare(b.name))[0];if(!m)break;s.assigned.push(m.name);m.count++;}}const missing=shifts.reduce((n,s)=>n+s.needed-s.assigned.length,0);const r=report('Chia lịch trực công bằng',['Ca','Cần','Đã gán','Còn thiếu'],shifts.map(s=>[s.id,s.needed,s.assigned.join(', '),s.needed-s.assigned.length]),missing+' vị trí còn thiếu. Thuật toán tham lam ưu tiên ca ít người rảnh và người ít ca; chỉnh Gán tay để thử phương án khác.',table(['Thành viên','Số ca'],members.map(m=>[m.name,m.count])));r.shifts=shifts;r.missing=missing;return r;}
export const spec={...{
  "id": "fair-rota-planner",
  "title": "Chia lịch trực công bằng",
  "description": "Nhập khung rảnh, số ca và ràng buộc; đề xuất phân ca rồi cho phép chỉnh bằng tay.",
  "live": true,
  "fields": [
    {
      "key": "members",
      "label": "Thành viên",
      "type": "rows",
      "value": [
        {
          "name": "An",
          "available": "S1,S2",
          "max": 2
        },
        {
          "name": "Bình",
          "available": "S1,S3",
          "max": 2
        },
        {
          "name": "Chi",
          "available": "S2,S3",
          "max": 2
        }
      ],
      "columns": [
        {
          "key": "name",
          "label": "Tên",
          "type": "text"
        },
        {
          "key": "available",
          "label": "Mã ca rảnh, cách dấu phẩy",
          "type": "text"
        },
        {
          "key": "max",
          "label": "Số ca tối đa",
          "type": "number"
        }
      ]
    },
    {
      "key": "shifts",
      "label": "Ca trực",
      "type": "rows",
      "value": [
        {
          "id": "S1",
          "needed": 1
        },
        {
          "id": "S2",
          "needed": 1
        },
        {
          "id": "S3",
          "needed": 1
        }
      ],
      "columns": [
        {
          "key": "id",
          "label": "Mã ca",
          "type": "text"
        },
        {
          "key": "needed",
          "label": "Số người",
          "type": "number"
        }
      ]
    },
    {
      "key": "overrides",
      "label": "Gán tay",
      "type": "rows",
      "value": [],
      "columns": [
        {
          "key": "shift",
          "label": "Mã ca",
          "type": "text"
        },
        {
          "key": "name",
          "label": "Tên",
          "type": "text"
        }
      ]
    }
  ]
},run:compute};
