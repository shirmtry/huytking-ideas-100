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
export function compute(v){const criteria=list(v.criteria).map(c=>({name:text(c.name),weight:number(c.weight,0,100000)}));if(!criteria.length||criteria.length>50||!criteria.some(c=>c.weight>0))throw Error('Cần 1–50 tiêu chí và tổng trọng số dương');const index=whole(v.criterion,1,criteria.length)-1,change=number(v.change,-100,1000);const options=list(v.options).map(o=>{const scores=words(o.scores).map(s=>number(s,0,10,'Điểm'));if(scores.length!==criteria.length)throw Error('Mỗi phương án cần đủ điểm theo thứ tự tiêu chí');return {name:text(o.name),scores};});if(!options.length)throw Error('Cần phương án');function rank(factor){const weights=criteria.map((c,i)=>c.weight*(i===index?factor:1)),sum=weights.reduce((a,b)=>a+b,0);if(!sum)throw Error('Tổng trọng số điều chỉnh bằng 0');return options.map(o=>({name:o.name,total:o.scores.reduce((a,s,i)=>a+s*weights[i]/sum,0)})).sort((a,b)=>b.total-a.total);}const ranking=rank(1),adjusted=rank(1+change/100);const r=report('Bảng quyết định có trọng số',['Phương án','Điểm gốc / 10','Sau điều chỉnh / 10'],ranking.map(o=>[o.name,o.total.toFixed(4),adjusted.find(x=>x.name===o.name).total.toFixed(4)]),'Dẫn đầu: '+ranking[0].name+'; sau đổi trọng số '+criteria[index].name+' '+change+'%: '+adjusted[0].name+'. Trọng số được chuẩn hóa theo tổng; điểm cao luôn tốt hơn.');r.ranking=ranking;r.adjusted=adjusted;return r;}
export const spec={...{
  "id": "weighted-choice-board",
  "title": "Bảng quyết định có trọng số",
  "description": "Đặt tiêu chí, trọng số và điểm; kiểm tra thay đổi kết quả khi điều chỉnh giả định.",
  "live": true,
  "fields": [
    {
      "key": "criteria",
      "label": "Tiêu chí",
      "type": "rows",
      "value": [
        {
          "name": "Chất lượng",
          "weight": 60
        },
        {
          "name": "Chi phí",
          "weight": 40
        }
      ],
      "columns": [
        {
          "key": "name",
          "label": "Tên",
          "type": "text"
        },
        {
          "key": "weight",
          "label": "Trọng số",
          "type": "number"
        }
      ]
    },
    {
      "key": "options",
      "label": "Phương án",
      "type": "rows",
      "value": [
        {
          "name": "A",
          "scores": "9,5"
        },
        {
          "name": "B",
          "scores": "7,9"
        }
      ],
      "columns": [
        {
          "key": "name",
          "label": "Tên",
          "type": "text"
        },
        {
          "key": "scores",
          "label": "Điểm 0–10 theo thứ tự tiêu chí",
          "type": "text"
        }
      ]
    },
    {
      "key": "criterion",
      "label": "Tiêu chí thay đổi (từ 1)",
      "type": "number",
      "value": 1,
      "min": 1,
      "max": 50
    },
    {
      "key": "change",
      "label": "Thay đổi trọng số (%)",
      "type": "number",
      "value": 20,
      "min": -100,
      "max": 1000
    }
  ]
},run:compute};
