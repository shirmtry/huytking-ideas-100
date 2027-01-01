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
export function compute(v){const width=whole(v.width,1,40),height=whole(v.height,1,40),palette=list(v.palette).map(p=>{const symbol=text(p.symbol,'Ký hiệu',2);if([...symbol].length!==1||symbol==='.'||/\s/u.test(symbol))throw Error('Ký hiệu cần một ký tự, khác dấu chấm và khoảng trắng');if(!/^#[0-9a-f]{6}$/i.test(p.color))throw Error('Màu cần #RRGGBB');return {symbol,color:p.color};});if(new Set(palette.map(p=>p.symbol)).size!==palette.length)throw Error('Ký hiệu màu trùng');if(!palette.some(p=>p.symbol===v.paint)&&v.paint!=='.')throw Error('Ký hiệu đang tô chưa có trong bảng màu');const source=String(v.pattern||'').split(/\r?\n/).map(line=>[...line]);if(source.length>height||source.some(row=>row.length>width))throw Error('Lưới ký hiệu vượt số hàng/cột đã chọn');const grid=Array.from({length:height},(_,y)=>Array.from({length:width},(_,x)=>source[y]?.[x]||'.'));for(const row of grid)for(const symbol of row)if(symbol!=='.'&&!palette.some(p=>p.symbol===symbol))throw Error('Ký hiệu chưa có màu: '+symbol);const repeat=v.repeat===undefined?1:whole(v.repeat,1,12);const counts=palette.map(p=>[p.symbol,p.color,grid.flat().filter(x=>x===p.symbol).length*repeat]);const cell=10;let body='';for(let y=0;y<height;y++)for(let x=0;x<width*repeat;x++){const symbol=grid[y][x%width],p=palette.find(p=>p.symbol===symbol);body+='<rect x="'+x*cell+'" y="'+y*cell+'" width="10" height="10" fill="'+(p?.color||'#ffffff')+'" stroke="#333" stroke-width=".25"/><text x="'+(x*cell+5)+'" y="'+(y*cell+7)+'" text-anchor="middle" style="fill:'+(p?'white':'#333')+';paint-order:stroke;stroke:#333;stroke-width:.2">'+e(symbol==='.'?'':symbol)+'</text>';}const diagram=svg(width*repeat*cell,height*cell,body);const r=report(v.repeat===undefined?'Bảng thêu pixel':'Dệt mẫu hạt cườm',['Ký hiệu','Màu','Số ô / hạt'],counts,width+' × '+height+' ô mỗi mẫu; lặp '+repeat+' lần ngang. Chọn ký hiệu rồi bấm ô để tô; dấu chấm là ô trống.',diagram);r.grid=grid;r.palette=palette;r.counts=counts;r.files.push(file('mau-ky-hieu.svg',diagram,'image/svg+xml'));return r;}
export const spec={...{
  "id": "bead-pattern-designer",
  "title": "Dệt mẫu hạt cườm",
  "description": "Tô hoa văn lặp theo hàng, đếm từng màu và xuất sơ đồ ký hiệu để làm vòng hoặc móc khóa.",
  "live": true,
  "fields": [
    {
      "key": "width",
      "label": "Số cột",
      "type": "number",
      "value": 8,
      "min": 1,
      "max": 40
    },
    {
      "key": "height",
      "label": "Số hàng",
      "type": "number",
      "value": 6,
      "min": 1,
      "max": 40
    },
    {
      "key": "palette",
      "label": "Bảng màu",
      "type": "rows",
      "value": [
        {
          "symbol": "A",
          "color": "#c24735"
        },
        {
          "symbol": "B",
          "color": "#247b73"
        }
      ],
      "columns": [
        {
          "key": "symbol",
          "label": "Ký hiệu (1 ký tự)",
          "type": "text"
        },
        {
          "key": "color",
          "label": "Màu",
          "type": "color"
        }
      ]
    },
    {
      "key": "paint",
      "label": "Ký hiệu đang tô (. để xóa)",
      "type": "text",
      "value": "A"
    },
    {
      "key": "pattern",
      "label": "Lưới ký hiệu (mỗi dòng một hàng, . là trống)",
      "type": "textarea",
      "value": "..AAAA..\n.ABBBBA.\nAB....BA\nAB....BA\n.ABBBBA.\n..AAAA.."
    },
    {
      "key": "repeat",
      "label": "Số lần lặp ngang",
      "type": "number",
      "value": 3,
      "min": 1,
      "max": 12
    }
  ]
},run:compute,enhance:function paintEnhance({root,getValues,setValues}){const custom=root.querySelector('#custom');const draw=()=>{const focused=document.activeElement?.getAttribute('aria-label');let r;try{r=compute(getValues());}catch{return;}custom.replaceChildren();const label=document.createElement('p');label.textContent='Bảng tô ô (dùng chuột, chạm hoặc Tab rồi Enter).';custom.append(label);const board=document.createElement('div');board.style.cssText='display:grid;grid-template-columns:repeat('+r.grid[0].length+',minmax(0,1fr));gap:2px;max-width:650px';r.grid.forEach((row,y)=>row.forEach((symbol,x)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Tô hàng '+(y+1)+' cột '+(x+1));b.textContent=symbol==='.'?'·':symbol;b.style.cssText='min-width:0;padding:0;aspect-ratio:1;border:1px solid #678;background:'+(r.palette.find(p=>p.symbol===symbol)?.color||'white');b.addEventListener('click',()=>{const values=getValues();r.grid[y][x]=values.paint;setValues({pattern:r.grid.map(row=>row.join('')).join('\n')});draw();});board.append(b);}));custom.append(board);if(focused)[...board.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')===focused)?.focus();};draw();root.addEventListener('workbench:result',draw);}};
