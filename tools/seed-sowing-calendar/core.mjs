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
export function compute(v){const events=[];for(const [index,b] of list(v.batches).entries()){const start=date(b.sow),germination=whole(b.germination,0,365),transplant=whole(b.transplant,1,730),care=whole(b.care,0,365),name=text(b.name);if(germination>transplant)throw Error('Ngày nảy mầm không thể sau ngày sang chậu');const push=(offset,phase)=>{const t=start+offset*86400000;events.push({uid:'seed-'+index+'-'+offset+'-'+phase,allDay:true,start:iso(t).replaceAll('-',''),end:iso(t+86400000).replaceAll('-',''),title:name+' · '+phase,description:'Lịch từ thông số do người dùng nhập; điều chỉnh theo quan sát thực tế.',date:iso(t),phase,name});};push(0,'Gieo hạt');push(germination,'Kiểm tra nảy mầm');push(transplant,'Sang chậu');if(care)for(let d=care;d<transplant;d+=care)push(d,'Kiểm tra độ ẩm / chăm sóc');if(events.length>5000)throw Error('Lịch tối đa 5000 sự kiện');}events.sort((a,b)=>a.start.localeCompare(b.start));const r=report('Lịch gieo hạt',['Ngày','Lô','Công việc'],events.map(x=>[x.date,x.name,x.phase]),events.length+' sự kiện toàn ngày, tính bằng số ngày từ lúc gieo. Thông số do bạn nhập theo bao bì hạt, không tự suy đoán lịch trồng.');r.events=events;r.files.push(file('lich-gieo-hat.ics',ical(events),'text/calendar;charset=utf-8'));return r;}
export const spec={...{
  "id": "seed-sowing-calendar",
  "title": "Lịch gieo hạt tùy chỉnh",
  "description": "Nhập thời gian nảy mầm và sang chậu từ bao bì hạt; tạo lịch chăm từng lô và xuất ICS.",
  "live": true,
  "fields": [
    {
      "key": "batches",
      "label": "Lô gieo hạt",
      "type": "rows",
      "value": [
        {
          "name": "Lô cải A",
          "sow": "2027-01-05",
          "germination": 5,
          "transplant": 21,
          "care": 3
        }
      ],
      "columns": [
        {
          "key": "name",
          "label": "Lô / giống",
          "type": "text"
        },
        {
          "key": "sow",
          "label": "Ngày gieo",
          "type": "date"
        },
        {
          "key": "germination",
          "label": "Ngày nảy mầm (từ gieo)",
          "type": "number"
        },
        {
          "key": "transplant",
          "label": "Ngày sang chậu (từ gieo)",
          "type": "number"
        },
        {
          "key": "care",
          "label": "Nhắc kiểm tra mỗi (ngày, 0=tắt)",
          "type": "number"
        }
      ]
    }
  ]
},run:compute};
