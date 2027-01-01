const BS=String.fromCharCode(92), CRLF=String.fromCharCode(13,10), NL=String.fromCharCode(10);
export const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function finite(value,min=-Infinity,max=Infinity,label='Giá trị'){if(!['number','string'].includes(typeof value)||typeof value==='string'&&!value.trim())throw Error(label+' phải là số');const n=Number(value);if(!Number.isFinite(n)||n<min||n>max)throw Error(label+' phải là số từ '+min+' đến '+max);return n;}
export function parseJSON(text,label='JSON'){try{return typeof text==='string'?JSON.parse(text):structuredClone(text);}catch(e){throw Error(label+' không hợp lệ: '+e.message);}}
export function csv(rows){return String.fromCharCode(65279)+rows.map(row=>row.map(value=>{let s=String(value??'');if('=+@-'.includes(s.trimStart()[0]||'NONE'))s="'"+s;return '"'+s.replaceAll('"','""')+'"';}).join(',')).join(CRLF);}
export function svgDocument(width,height,body){return '<svg xmlns="http://www.w3.org/2000/svg" width="'+finite(width,1,100000)+'" height="'+finite(height,1,100000)+'" viewBox="0 0 '+width+' '+height+'">'+body+'</svg>';}
export function ics(events){
 const esc=s=>String(s??'').replaceAll(BS,BS+BS).replaceAll(CRLF,NL).replaceAll(String.fromCharCode(13),NL).replaceAll(NL,BS+'n').replaceAll(';',BS+';').replaceAll(',',BS+',');
 const stamp=date=>{const d=new Date(date);if(!Number.isFinite(d.getTime()))throw Error('Ngày lịch không hợp lệ');return d.toISOString().slice(0,19).replaceAll('-','').replaceAll(':','')+'Z';};
 const fold=line=>{const parts=[];let chunk='';for(const c of line){if(new TextEncoder().encode(chunk+c).length>73){parts.push(chunk);chunk=' '+c;}else chunk+=c;}parts.push(chunk);return parts.join(CRLF);};
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//HUYTKING//Local tools//VI','CALSCALE:GREGORIAN',...events.flatMap((e,i)=>['BEGIN:VEVENT','UID:'+esc(e.uid||'event-'+i+'@huytking.local'),'DTSTAMP:20270101T000000Z','DTSTART:'+stamp(e.start??e.date),...(e.end?['DTEND:'+stamp(e.end)]:[]),'SUMMARY:'+esc(e.summary??e.title),...(e.description?['DESCRIPTION:'+esc(e.description)]:[]),'END:VEVENT']),'END:VCALENDAR'].map(fold).join(CRLF)+CRLF;
}
