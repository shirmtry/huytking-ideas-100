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
function svg(w,h,body){return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'cm" height="'+h+'cm" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Sơ đồ kích thước"><style>text{font:5px sans-serif;fill:#153b42}.cut{fill:none;stroke:#143d45;stroke-width:.5}.fold{fill:none;stroke:#b5452d;stroke-width:.4;stroke-dasharray:3 2}</style>'+body+'</svg>';}
function file(name,content,type='text/plain;charset=utf-8'){return {name,content,type};}
function report(title,heads,rows,summary,extra=''){const html=page(title,'<p>'+e(summary)+'</p>'+extra+table(heads,rows));return {summary,text:summary+'\n'+rows.map(r=>r.join(' | ')).join('\n'),html,files:[file('ket-qua.csv',csv([heads,...rows]),'text/csv;charset=utf-8'),file('ket-qua.html',html,'text/html;charset=utf-8')]};}
function ical(events){const slash=String.fromCharCode(92),nl=String.fromCharCode(10),crlf=String.fromCharCode(13,10);const esc=s=>String(s).replaceAll(slash,slash+slash).replaceAll(nl,slash+'n').replaceAll(String.fromCharCode(13),'').replaceAll(',',slash+',').replaceAll(';',slash+';');const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//HUYTKING//Local Tools//VI','CALSCALE:GREGORIAN',...events.flatMap(x=>['BEGIN:VEVENT','UID:'+x.uid+'@huytking.local','DTSTAMP:20270101T000000Z','DTSTART'+(x.allDay?';VALUE=DATE':'')+':'+x.start,'DTEND'+(x.allDay?';VALUE=DATE':'')+':'+x.end,'SUMMARY:'+esc(x.title),'DESCRIPTION:'+esc(x.description||''),'END:VEVENT']),'END:VCALENDAR'];return lines.map(line=>{let result='',bytes=0;for(const ch of line){const b=new TextEncoder().encode(ch).length;if(bytes+b>73){result+=crlf+' ';bytes=1;}result+=ch;bytes+=b;}return result;}).join(crlf)+crlf;}
export function compute(v){const width=number(v.fabric,1,1000),seam=number(v.seam,0,20),pieces=[];for(const p of list(v.pieces)){const w=number(p.width,0.1,1000)+2*seam,h=number(p.height,0.1,1000)+2*seam,qty=whole(p.qty,1,200);text(p.name);if(w>width&&(!v.rotate||p.grain||h>width))throw Error('Miếng rập không vừa khổ vải: '+p.name);if(pieces.length+qty>300)throw Error('Tối đa 300 miếng');for(let i=0;i<qty;i++)pieces.push({name:p.name,w,h,grain:!!p.grain});}pieces.sort((a,b)=>b.h-a.h);const shelves=[];for(const p of pieces){let placement=null;for(const shelf of shelves){for(const rotate of [false,true]){if(rotate&&(!v.rotate||p.grain))continue;const w=rotate?p.h:p.w,h=rotate?p.w:p.h;if(h<=shelf.height&&shelf.used+w<=width){placement={shelf,w,h,rotate};break;}}if(placement)break;}if(!placement){let w=p.w,h=p.h,rotate=false;if(v.rotate&&!p.grain&&(w>width||(h>w&&h<=width))){[w,h]=[h,w];rotate=true;}const shelf={y:shelves.reduce((s,x)=>s+x.height,0),height:h,used:0,pieces:[]};shelves.push(shelf);placement={shelf,w,h,rotate};}const {shelf,w,h,rotate}=placement;shelf.pieces.push({...p,x:shelf.used,y:shelf.y,width:w,height:h,rotated:rotate});shelf.used+=w;}const layout=shelves.flatMap(s=>s.pieces),length=shelves.reduce((s,x)=>s+x.height,0);let body='<rect width="'+width+'" height="'+Math.max(1,length)+'" fill="#f4f0e5" stroke="#174d59"/>';for(const p of layout)body+='<rect x="'+p.x+'" y="'+p.y+'" width="'+p.width+'" height="'+p.height+'" fill="#b8d8d0" stroke="#174d59" stroke-width=".3"/><text x="'+(p.x+2)+'" y="'+(p.y+7)+'">'+e(p.name)+(p.rotated?' ↻':' ↑')+'</text>';const diagram=svg(width,Math.max(1,length),body),area=layout.reduce((s,p)=>s+p.width*p.height,0);const r=report('Xếp vải theo rập chữ nhật',['Tên','X cm','Y cm','Rộng gồm mép','Cao gồm mép','Xoay'],layout.map(p=>[p.name,p.x,p.y,p.width,p.height,p.rotated?'90°':'Không']),length+' cm vải dài cần cho khổ '+width+' cm; phủ '+(length?area/(width*length)*100:0).toFixed(1)+'%. Xếp theo kệ tham lam, không đảm bảo phương án tối ưu; mũi tên biểu thị hướng sợi.',diagram);r.layout=layout;r.length=length;r.files.push(file('so-do-xep-vai.svg',diagram,'image/svg+xml'));return r;}
export const spec={...{
  "id": "fabric-cut-layout",
  "title": "Xếp vải theo rập chữ nhật",
  "description": "Nhập các miếng rập chữ nhật, hướng sợi và mép chừa; thử phương án xếp trên khổ vải.",
  "live": true,
  "fields": [
    {
      "key": "fabric",
      "label": "Khổ vải (cm)",
      "type": "number",
      "value": 140,
      "min": 1,
      "max": 1000
    },
    {
      "key": "seam",
      "label": "Mép chừa mỗi cạnh (cm)",
      "type": "number",
      "value": 1,
      "min": 0,
      "max": 20,
      "step": 0.1
    },
    {
      "key": "rotate",
      "label": "Cho xoay miếng không khóa hướng sợi",
      "type": "checkbox",
      "value": true
    },
    {
      "key": "pieces",
      "label": "Miếng rập",
      "type": "rows",
      "value": [
        {
          "name": "Thân",
          "width": 50,
          "height": 70,
          "qty": 2,
          "grain": true
        },
        {
          "name": "Túi",
          "width": 20,
          "height": 25,
          "qty": 2,
          "grain": false
        }
      ],
      "columns": [
        {
          "key": "name",
          "label": "Tên",
          "type": "text"
        },
        {
          "key": "width",
          "label": "Ngang (cm)",
          "type": "number"
        },
        {
          "key": "height",
          "label": "Dọc sợi (cm)",
          "type": "number"
        },
        {
          "key": "qty",
          "label": "Số lượng",
          "type": "number"
        },
        {
          "key": "grain",
          "label": "Khóa hướng sợi",
          "type": "checkbox"
        }
      ]
    }
  ]
},run:compute};
