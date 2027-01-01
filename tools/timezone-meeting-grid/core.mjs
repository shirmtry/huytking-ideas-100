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
export function compute(v){const day=date(v.day),duration=whole(v.duration,15,240,'Thời lượng'),cities=list(v.cities).map(c=>{text(c.city);const format=new Intl.DateTimeFormat('en-GB',{timeZone:c.zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});const parse=s=>{if(!/^\d{2}:\d{2}$/.test(s))throw Error('Giờ làm việc cần HH:mm');const [h,m]=s.split(':').map(Number);if(h>23||m>59)throw Error('Giờ làm việc sai');return h*60+m;};return {...c,format,a:parse(c.start),b:parse(c.end)};});if(!cities.length)throw Error('Cần ít nhất một thành phố');const available=(t,c)=>{for(let x=t;x<t+duration*60000;x+=60000){const parts=c.format.formatToParts(new Date(x));const m=Number(parts.find(p=>p.type==='hour').value)*60+Number(parts.find(p=>p.type==='minute').value);if(c.a===c.b||!(c.a<c.b?m>=c.a&&m<c.b:m>=c.a||m<c.b))return false;}return true;};const slots=[];for(let t=day;t<day+86400000;t+=1800000)if(cities.every(c=>available(t,c)))slots.push(t);const chosen=instant(v.chosen);if(chosen<day||chosen>=day+86400000)throw Error('Giờ mời cần nằm trong ngày UTC đã chọn');const output=slots.map(t=>[new Date(t).toISOString().slice(11,16)+' UTC',...cities.map(c=>c.format.format(new Date(t)))]);const ok=cities.every(c=>available(chosen,c));const summary=slots.length+' khung trùng giờ làm việc; lời mời '+(ok?'phù hợp':'ngoài giờ ít nhất một thành phố')+'. Khung được lấy mỗi 30 phút; giờ làm có thể qua nửa đêm.';const r=report('Bàn hẹn nhiều múi giờ',['Bắt đầu',...cities.map(c=>c.city+' ('+c.zone+')')],output,summary);r.slots=slots;r.files.push(file('loi-moi.ics',ical([{uid:'meeting-'+chosen,start:new Date(chosen).toISOString().replace(/[-:]/g,'').replace('.000',''),end:new Date(chosen+duration*60000).toISOString().replace(/[-:]/g,'').replace('.000',''),title:text(v.title),description:cities.map(c=>c.city+': '+c.format.format(new Date(chosen))).join('; ')}]),'text/calendar;charset=utf-8'));return r;}
export const spec={...{
  "id": "timezone-meeting-grid",
  "title": "Bàn hẹn nhiều múi giờ",
  "description": "Đặt giờ làm việc theo thành phố, xem vùng giờ trùng nhau và xuất lời hẹn ICS.",
  "live": true,
  "fields": [
    {
      "key": "day",
      "label": "Ngày khảo sát (UTC)",
      "type": "date",
      "value": "2027-01-05"
    },
    {
      "key": "duration",
      "label": "Thời lượng (phút)",
      "type": "number",
      "value": 60,
      "min": 15,
      "max": 240,
      "step": 15
    },
    {
      "key": "chosen",
      "label": "Giờ mời họp (UTC)",
      "type": "datetime-local",
      "value": "2027-01-05T09:00"
    },
    {
      "key": "title",
      "label": "Tên cuộc họp",
      "type": "text",
      "value": "Hẹn nhóm"
    },
    {
      "key": "cities",
      "label": "Thành phố",
      "type": "rows",
      "value": [
        {
          "city": "Hà Nội",
          "zone": "Asia/Ho_Chi_Minh",
          "start": "09:00",
          "end": "18:00"
        },
        {
          "city": "London",
          "zone": "Europe/London",
          "start": "09:00",
          "end": "17:00"
        }
      ],
      "columns": [
        {
          "key": "city",
          "label": "Tên",
          "type": "text"
        },
        {
          "key": "zone",
          "label": "Múi giờ IANA",
          "type": "text"
        },
        {
          "key": "start",
          "label": "Bắt đầu HH:mm",
          "type": "text"
        },
        {
          "key": "end",
          "label": "Kết thúc HH:mm",
          "type": "text"
        }
      ]
    }
  ]
},run:compute};
