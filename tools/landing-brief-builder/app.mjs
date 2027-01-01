import {fields,validateBrief,exportHTML} from './core.mjs';
import {$,element,textRow,download,notify,load,save,chrome,importJSON} from './ui.mjs';
const key='huytking-landing-brief-builder-v1';let brief=load(key,validateBrief,null);chrome();
function fill(){for(const name of fields)$(name).value=brief?.[name]||'';}
function render(){const out=$('cards');out.replaceChildren();$('count').textContent=brief?'1':'0';$('export').disabled=!brief;$('backup').disabled=!brief;if(!brief){out.append(element('p','Chưa có brief. Điền thông tin rồi lưu để xem bản bàn giao.','empty'));return;}out.append(element('h3',brief.title));for(const [title,key] of [['Đối tượng','audience'],['Vấn đề','problem'],['Giải pháp và lợi ích','solution'],['Bằng chứng và nguồn','evidence'],['Lời kêu gọi hành động','cta'],['URL hành động','ctaUrl']])if(brief[key])out.append(textRow(title,brief[key]));}
$('form').onsubmit=event=>{event.preventDefault();try{brief=validateBrief(Object.fromEntries(fields.map(name=>[name,$(name).value])));save(key,brief);render();}catch(error){notify(error.message,true);}};
$('export').onclick=()=>{if(brief)download('landing-brief.html',exportHTML(brief),'text/html;charset=utf-8');};$('backup').onclick=()=>{if(brief)download('landing-brief.json',JSON.stringify(brief,null,2));};
importJSON($('import'),validateBrief,value=>{brief=value;fill();save(key,brief);render();});fill();render();
