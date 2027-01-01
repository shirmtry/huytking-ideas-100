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
export function compute(v){const width=number(v.width,10,1000),height=number(v.height,10,1000),depth=number(v.depth,5,300),levels=whole(v.levels,1,20),board=number(v.board,.1,10),bay=(height-(levels+1)*board)/levels;if(bay<=0||width<=2*board)throw Error('Số tầng hoặc ván quá dày so với kệ');const objects=list(v.objects).map(p=>({name:text(p.name),level:whole(p.level,1,levels),x:number(p.x,0,width),width:number(p.width,.1,width),height:number(p.height,.1,height),depth:number(p.depth,.1,300)}));const warnings=[];for(const p of objects){if(p.x<board||p.x+p.width>width-board||p.height>bay||p.depth>depth)warnings.push(p.name+' vượt ô kệ hoặc chiều sâu');}for(let i=0;i<objects.length;i++)for(let j=i+1;j<objects.length;j++){const a=objects[i],b=objects[j];if(a.level===b.level&&a.x<b.x+b.width&&b.x<a.x+a.width)warnings.push(a.name+' chồng '+b.name);}let body='<rect width="'+width+'" height="'+height+'" fill="#f4ede1" stroke="#174d59"/>';for(let i=0;i<=levels;i++){const y=height-board-i*(bay+board);body+='<rect y="'+Math.max(0,y)+'" width="'+width+'" height="'+board+'" fill="#8f7150"/>';}for(const p of objects){const baseline=height-board-(p.level-1)*(bay+board);body+='<rect x="'+p.x+'" y="'+(baseline-p.height)+'" width="'+p.width+'" height="'+p.height+'" fill="#a7d0c8" stroke="#174d59" stroke-width=".4"/><text x="'+(p.x+1)+'" y="'+(baseline-p.height+6)+'">'+e(p.name)+'</text>';}const diagram=svg(width,height,body);const r=report('Bản bố trí góc trưng bày',['Vật','Tầng','X','Rộng','Cao','Sâu'],objects.map(p=>[p.name,p.level,p.x,p.width,p.height,p.depth]),'Mỗi ô cao '+bay.toFixed(2)+' cm; '+(warnings.length?'cần sửa: '+warnings.join('; '):'mọi vật vừa ô kệ, không chồng nhau.')+' Sơ đồ là mặt đứng; kiểm tra độ chịu lực theo kệ thực tế.',diagram);r.warnings=warnings;r.bay=bay;r.files.push(file('ke-trung-bay.svg',diagram,'image/svg+xml'));return r;}
export const spec={...{
  "id": "display-shelf-planner",
  "title": "Bản bố trí góc trưng bày",
  "description": "Vẽ kệ theo kích thước, đặt vật trưng bày dạng khối và xuất bảng đo để sắp xếp ngoài đời.",
  "live": true,
  "fields": [
    {
      "key": "width",
      "label": "Rộng kệ (cm)",
      "type": "number",
      "value": 120,
      "min": 10,
      "max": 1000
    },
    {
      "key": "height",
      "label": "Cao kệ (cm)",
      "type": "number",
      "value": 150,
      "min": 10,
      "max": 1000
    },
    {
      "key": "depth",
      "label": "Sâu kệ (cm)",
      "type": "number",
      "value": 35,
      "min": 5,
      "max": 300
    },
    {
      "key": "levels",
      "label": "Số tầng đều nhau",
      "type": "number",
      "value": 3,
      "min": 1,
      "max": 20
    },
    {
      "key": "board",
      "label": "Dày ván (cm)",
      "type": "number",
      "value": 2,
      "min": 0.1,
      "max": 10,
      "step": 0.1
    },
    {
      "key": "objects",
      "label": "Vật trưng bày",
      "type": "rows",
      "value": [
        {
          "name": "Bình gốm",
          "level": 1,
          "x": 10,
          "width": 20,
          "height": 30,
          "depth": 20
        },
        {
          "name": "Khung ảnh",
          "level": 2,
          "x": 50,
          "width": 25,
          "height": 35,
          "depth": 5
        }
      ],
      "columns": [
        {
          "key": "name",
          "label": "Tên",
          "type": "text"
        },
        {
          "key": "level",
          "label": "Tầng từ dưới lên",
          "type": "number"
        },
        {
          "key": "x",
          "label": "X từ trái (cm)",
          "type": "number"
        },
        {
          "key": "width",
          "label": "Rộng (cm)",
          "type": "number"
        },
        {
          "key": "height",
          "label": "Cao (cm)",
          "type": "number"
        },
        {
          "key": "depth",
          "label": "Sâu (cm)",
          "type": "number"
        }
      ]
    }
  ]
},run:compute};
