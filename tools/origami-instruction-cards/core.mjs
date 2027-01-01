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
export function compute(v){const types=['Vuông','Gấp ngang','Gấp dọc','Gấp chéo','Lật mặt'];const steps=list(v.steps).map(s=>{if(!types.includes(s.diagram))throw Error('Kiểu sơ đồ không hợp lệ');return {...s,instruction:text(s.instruction)};});const cards=steps.map((s,i)=>{let body='<rect x="15" y="10" width="80" height="80" fill="#e4f0ec" stroke="#174d59"/>';if(s.diagram==='Gấp ngang')body+='<path class="fold" d="M 15 50 H 95"/><path d="M 65 75 Q 115 50 65 25" fill="none" stroke="#b5452d"/>';if(s.diagram==='Gấp dọc')body+='<path class="fold" d="M 55 10 V 90"/><path d="M 30 70 Q 55 110 80 70" fill="none" stroke="#b5452d"/>';if(s.diagram==='Gấp chéo')body+='<path class="fold" d="M 15 10 L 95 90"/>';if(s.diagram==='Lật mặt')body+='<path d="M 35 35 A 25 25 0 1 1 35 70" fill="none" stroke="#b5452d"/><path d="M 35 70 l 1 -12 l 10 8 Z" fill="#b5452d"/>';return '<article><h2>Bước '+(i+1)+'</h2>'+svg(110,100,body)+'<h3>'+e(s.instruction)+'</h3><p>'+e(s.note||'')+'</p></article>';}).join('');const r=report(text(v.title),['Bước','Hướng dẫn','Sơ đồ','Ghi chú'],steps.map((s,i)=>[i+1,s.instruction,s.diagram,s.note]),steps.length+' bước tự biên soạn. Dùng nút lên/xuống để đổi thứ tự; đường đứt là nếp gấp, nét liền là cạnh giấy.',cards);r.steps=steps;return r;}
export const spec={...{
  "id": "origami-instruction-cards",
  "title": "Thẻ bước gấp giấy",
  "description": "Sắp xếp các bước hướng dẫn tự viết với sơ đồ SVG đơn giản, xuất trang hướng dẫn có đánh số.",
  "live": true,
  "fields": [
    {
      "key": "title",
      "label": "Tên hướng dẫn",
      "type": "text",
      "value": "Mẫu gấp tự biên soạn"
    },
    {
      "key": "steps",
      "label": "Bước gấp",
      "type": "rows",
      "value": [
        {
          "instruction": "Đặt giấy vuông trước mặt.",
          "diagram": "Vuông",
          "note": "Mặt màu ở phía dưới"
        },
        {
          "instruction": "Gấp đôi theo đường chéo rồi mở ra.",
          "diagram": "Gấp chéo",
          "note": "Miết nhẹ nếp gấp"
        },
        {
          "instruction": "Gấp đôi theo chiều ngang.",
          "diagram": "Gấp ngang",
          "note": "Canh hai cạnh trùng nhau"
        }
      ],
      "columns": [
        {
          "key": "instruction",
          "label": "Hướng dẫn",
          "type": "text"
        },
        {
          "key": "diagram",
          "label": "Sơ đồ",
          "type": "select",
          "options": [
            "Vuông",
            "Gấp ngang",
            "Gấp dọc",
            "Gấp chéo",
            "Lật mặt"
          ]
        },
        {
          "key": "note",
          "label": "Ghi chú",
          "type": "text"
        }
      ]
    }
  ]
},run:compute};
