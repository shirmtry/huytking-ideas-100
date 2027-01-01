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
export function compute(v){const t=number(v.thickness,0,5),l=number(v.length,10,1000)+2*t,w=number(v.width,10,1000)+2*t,h=number(v.height,10,1000),g=number(v.glue,3,100),flap=w/2;if(g>Math.min(l,w)/2)throw Error('Tai dán quá rộng so với thân hộp');const margin=12,width=2*(l+w)+g+2*margin,height=h+2*flap+2*margin,y=margin+flap;let x=margin+g;let body='<path class="cut" d="M '+x+' '+y+' L '+(x-g)+' '+(y+g/2)+' L '+(x-g)+' '+(y+h-g/2)+' L '+x+' '+(y+h)+'"/><line class="fold" x1="'+x+'" y1="'+y+'" x2="'+x+'" y2="'+(y+h)+'"/>';for(const [i,p] of [l,w,l,w].entries()){body+='<path class="cut" d="M '+x+' '+y+' V '+(y-flap)+' H '+(x+p)+' V '+y+' M '+x+' '+(y+h)+' V '+(y+h+flap)+' H '+(x+p)+' V '+(y+h)+'"/><line class="fold" x1="'+x+'" y1="'+y+'" x2="'+(x+p)+'" y2="'+y+'"/><line class="fold" x1="'+x+'" y1="'+(y+h)+'" x2="'+(x+p)+'" y2="'+(y+h)+'"/><text x="'+(x+3)+'" y="'+(y+h/2)+'">Mặt '+(i+1)+' · '+p.toFixed(1)+' mm</text>';body+='<line class="'+(i<3?'fold':'cut')+'" x1="'+(x+p)+'" y1="'+y+'" x2="'+(x+p)+'" y2="'+(y+h)+'"/>';x+=p;}const diagram=svg(width,height,body+'<text x="12" y="8">Cắt: nét xanh · Gấp: nét đứt đỏ · In 100%</text>');const r=report('Khuôn hộp bốn vạt',['Thông số','mm'],[['Dài trong',v.length],['Rộng trong',v.width],['Cao',h],['Bù mỗi cạnh',2*t],['Tai dán',g],['Vạt',flap],['Khổ khuôn rộng',width],['Khổ khuôn cao',height]],'Khuôn tham khảo hộp bốn vạt. Bù 2 lần độ dày vào dài/rộng; vạt bằng nửa chiều rộng. Cắt thử trên giấy nháp trước khi dùng vật liệu chính.',diagram);r.dimensions={width,height};r.svg=diagram;r.files.push(file('khuon-hop.svg',diagram,'image/svg+xml'));return r;}
export const spec={...{
  "id": "paper-box-dieline",
  "title": "Dựng khuôn hộp giấy",
  "description": "Nhập kích thước hộp, tai dán và độ dày; xem khuôn 2D có đường cắt gấp rồi xuất SVG.",
  "live": true,
  "fields": [
    {
      "key": "length",
      "label": "Dài hộp (mm)",
      "type": "number",
      "value": 100,
      "min": 10,
      "max": 1000
    },
    {
      "key": "width",
      "label": "Rộng hộp (mm)",
      "type": "number",
      "value": 60,
      "min": 10,
      "max": 1000
    },
    {
      "key": "height",
      "label": "Cao hộp (mm)",
      "type": "number",
      "value": 80,
      "min": 10,
      "max": 1000
    },
    {
      "key": "glue",
      "label": "Tai dán (mm)",
      "type": "number",
      "value": 15,
      "min": 3,
      "max": 100
    },
    {
      "key": "thickness",
      "label": "Độ dày giấy (mm)",
      "type": "number",
      "value": 0.5,
      "min": 0,
      "max": 5,
      "step": 0.1
    }
  ]
},run:compute};
