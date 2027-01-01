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
export function compute(v){const week=date(v.week),open=whole(v.open,0,23),close=whole(v.close,1,24),days=whole(v.days,1,7);if(close<=open)throw Error('Giờ đóng phải sau giờ mở');const bookings=list(v.bookings).map((b,i)=>({...b,id:i+1,room:text(b.room),title:text(b.title),a:instant(b.start),z:instant(b.end)}));for(const b of bookings)if(b.z<=b.a)throw Error('Kết thúc phải sau bắt đầu');const conflicts=[];for(let i=0;i<bookings.length;i++)for(let j=i+1;j<bookings.length;j++){const a=bookings[i],b=bookings[j];if(a.room===b.room&&a.a<b.z&&b.a<a.z)conflicts.push([a.id,b.id,a.room]);}const capacity=days*(close-open)*60;const utilization=[...new Set(bookings.map(b=>b.room))].map(room=>{let minutes=0;for(let d=0;d<days;d++){const a=week+d*86400000+open*3600000,z=week+d*86400000+close*3600000;const intervals=bookings.filter(b=>b.room===room).map(b=>[Math.max(a,b.a),Math.min(z,b.z)]).filter(([s,e])=>e>s).sort((x,y)=>x[0]-y[0]);let end=-Infinity;for(const [s,e] of intervals){minutes+=Math.max(0,e-Math.max(s,end))/60000;end=Math.max(end,e);}}return [room,minutes,capacity,(minutes/capacity*100).toFixed(2)+'%'];});const r=report('Lịch sử dụng không gian',['Phòng','Phút đã đặt (hợp)','Phút mở','Tỷ lệ'],utilization,conflicts.length+' cặp xung đột. Tỷ lệ tính hợp các khoảng trong giờ mở của tuần đã chọn, không đếm trùng; mọi mốc dùng giờ địa phương chung.',table(['Lượt A','Lượt B','Phòng'],conflicts)+table(['Phòng','Nội dung','Bắt đầu','Kết thúc'],bookings.map(b=>[b.room,b.title,b.start,b.end])));r.conflicts=conflicts;r.utilization=utilization;return r;}
export const spec={...{
  "id": "room-usage-planner",
  "title": "Lịch sử dụng không gian",
  "description": "Lập các khung đặt phòng, tìm xung đột và xem tỷ lệ sử dụng theo tuần.",
  "live": true,
  "fields": [
    {
      "key": "week",
      "label": "Ngày đầu tuần",
      "type": "date",
      "value": "2027-01-04"
    },
    {
      "key": "open",
      "label": "Giờ mở (0–23)",
      "type": "number",
      "value": 8,
      "min": 0,
      "max": 23
    },
    {
      "key": "close",
      "label": "Giờ đóng (1–24)",
      "type": "number",
      "value": 18,
      "min": 1,
      "max": 24
    },
    {
      "key": "days",
      "label": "Số ngày mở trong tuần",
      "type": "number",
      "value": 5,
      "min": 1,
      "max": 7
    },
    {
      "key": "bookings",
      "label": "Đặt phòng",
      "type": "rows",
      "value": [
        {
          "room": "Phòng A",
          "title": "Nhóm 1",
          "start": "2027-01-04T09:00",
          "end": "2027-01-04T11:00"
        },
        {
          "room": "Phòng A",
          "title": "Nhóm 2",
          "start": "2027-01-04T10:00",
          "end": "2027-01-04T12:00"
        }
      ],
      "columns": [
        {
          "key": "room",
          "label": "Phòng",
          "type": "text"
        },
        {
          "key": "title",
          "label": "Nội dung",
          "type": "text"
        },
        {
          "key": "start",
          "label": "Bắt đầu",
          "type": "datetime-local"
        },
        {
          "key": "end",
          "label": "Kết thúc",
          "type": "datetime-local"
        }
      ]
    }
  ]
},run:compute};
