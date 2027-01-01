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
export function compute(v){const stock=number(v.stock,1,100000),kerf=number(v.kerf,0,50),parts=[];for(const p of list(v.parts)){const length=number(p.length,1,stock,'Chiều dài đoạn'),qty=whole(p.qty,1,500);text(p.name);if(parts.length+qty>500)throw Error('Tối đa 500 đoạn');for(let i=0;i<qty;i++)parts.push({name:p.name,length});}parts.sort((a,b)=>b.length-a.length);const boards=[];for(const p of parts){let b=boards.find(b=>b.used+p.length+(b.parts.length?kerf:0)<=stock+1e-9);if(!b){b={used:0,parts:[]};boards.push(b);}const start=b.used+(b.parts.length?kerf:0);b.parts.push({...p,start});b.used=start+p.length;}const width=300,rowHeight=24;let body='';boards.forEach((b,i)=>{const y=10+i*rowHeight;body+='<rect x="0" y="'+y+'" width="300" height="16" fill="#eee"/>';for(const p of b.parts)body+='<rect x="'+(p.start/stock*width)+'" y="'+y+'" width="'+(p.length/stock*width)+'" height="16" fill="#aed6d1" stroke="#174d59" stroke-width=".5"/><text x="'+(p.start/stock*width+1)+'" y="'+(y+10)+'">'+e(p.name)+' '+p.length+'</text>';});const diagram=svg(width,Math.max(40,boards.length*rowHeight+12),body);const waste=boards.reduce((n,b)=>n+stock-b.used,0);const r=report('Danh sách cắt gỗ',['Thanh','Các đoạn theo thứ tự','Đã dùng (mm)','Còn dư (mm)'],boards.map((b,i)=>[i+1,b.parts.map(p=>p.name+':'+p.length).join(' → '),b.used,Number((stock-b.used).toFixed(3))]),boards.length+' thanh; '+waste+' mm dư; kerf '+kerf+' mm giữa hai đoạn. Xếp tham lam đoạn dài trước, không đảm bảo số thanh tối ưu. Phần kerf cuối thanh không được tính khi hết vật liệu.',diagram);r.boards=boards;r.waste=waste;r.files.push(file('so-do-cat.svg',diagram,'image/svg+xml'));return r;}
export const spec={...{
  "id": "wood-cut-list",
  "title": "Tối ưu danh sách cắt gỗ",
  "description": "Xếp các đoạn cần cắt lên thanh gỗ tiêu chuẩn, tính hao hụt và in sơ đồ cắt có độ rộng lưỡi.",
  "live": true,
  "fields": [
    {
      "key": "stock",
      "label": "Chiều dài thanh chuẩn (mm)",
      "type": "number",
      "value": 2400,
      "min": 1,
      "max": 100000
    },
    {
      "key": "kerf",
      "label": "Độ rộng lưỡi cưa (mm)",
      "type": "number",
      "value": 3,
      "min": 0,
      "max": 50,
      "step": 0.1
    },
    {
      "key": "parts",
      "label": "Đoạn cần cắt",
      "type": "rows",
      "value": [
        {
          "name": "A",
          "length": 800,
          "qty": 3
        },
        {
          "name": "B",
          "length": 500,
          "qty": 2
        }
      ],
      "columns": [
        {
          "key": "name",
          "label": "Mã đoạn",
          "type": "text"
        },
        {
          "key": "length",
          "label": "Dài (mm)",
          "type": "number"
        },
        {
          "key": "qty",
          "label": "Số lượng",
          "type": "number"
        }
      ]
    }
  ]
},run:compute};
