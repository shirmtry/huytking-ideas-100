import { MAX_BACKUP_BYTES,normalizeRecord,validateState,escapeHTML as e,exportHTML,jsonLD } from './core.mjs';
const slug='faq-workshop',key='huytking-'+slug+'-v1',form=document.querySelector('#editor'),fields=["group","question","answer","evidence"];
let state={version:1,tool:slug,records:[]},editing=null;
function showError(message){const box=document.querySelector('#error');box.textContent=message;box.hidden=false;}
function clearError(){document.querySelector('#error').hidden=true;}
function announce(message){document.querySelector('#feedback').textContent=message;}
let revision=0,snapshot=null,locked=false;
try {snapshot=localStorage.getItem(key);if(snapshot!==null)state=validateState(JSON.parse(snapshot));}catch{locked=true;announce('Không đọc được bản lưu. Bản cũ được giữ nguyên; bạn có thể làm việc trong phiên này và Sao lưu JSON.');}
form.addEventListener('input',()=>revision++);
try {const theme=localStorage.getItem(key+'-theme');if(['dark','light'].includes(theme))document.body.dataset.theme=theme;}catch{}
document.querySelector('#theme').addEventListener('click',()=>{const current=document.body.dataset.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');document.body.dataset.theme=current==='dark'?'light':'dark';try{localStorage.setItem(key+'-theme',document.body.dataset.theme);}catch{}});
function save(message){revision++;try {if(locked || localStorage.getItem(key)!==snapshot){locked=true;throw Error('storage changed');}const serialized=JSON.stringify(state);localStorage.setItem(key,serialized);snapshot=serialized;announce(message);}catch {announce('Bản lưu cũ được giữ nguyên vì không đọc được, hết chỗ hoặc đã thay đổi ở tab khác. Dữ liệu còn trong phiên này; hãy bấm Sao lưu JSON trước khi đóng trang.');}}
function download(name,body,type='application/json'){const blob=new Blob([body],{type}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function clearForm(){form.reset();editing=null;document.querySelector('#form-title').textContent='Tạo mục mới';document.querySelector('#cancel').hidden=true;}
function render(){document.querySelector('#count').textContent=String(state.records.length);document.querySelector('#empty').hidden=state.records.length>0;document.querySelector('#cards').innerHTML=state.records.map(record=>'<article class="card" data-id="'+e(record.id)+'">'+'<span class="badge">'+e(record.group)+'</span><h3>'+e(record.question)+'</h3><p>'+e(record.answer)+'</p>'+(record.evidence?'<p><a href="'+e(record.evidence)+'" target="_blank" rel="noreferrer">Bằng chứng ↗</a></p>':'<p class="hint">Chưa gắn URL bằng chứng.</p>')+'<div class="actions"><button type="button" data-action="edit" data-id="'+e(record.id)+'">Sửa</button><button type="button" data-action="delete" data-id="'+e(record.id)+'">Xóa</button></div></article>').join('');}
form.addEventListener('submit',event=>{event.preventDefault();try{const raw=Object.fromEntries(new FormData(form));raw.id=editing||crypto.randomUUID();const record=normalizeRecord(raw),records=editing?state.records.map(r=>r.id===editing?record:r):[...state.records,record];state=validateState({...state,records});clearForm();clearError();render();save('Đã lưu mục.');}catch(error){showError(error.message);}});
document.querySelector('#cancel').addEventListener('click',()=>{revision++;clearForm();});
document.querySelector('#cards').addEventListener('click',event=>{const button=event.target.closest('button[data-action]');if(!button)return;const record=state.records.find(r=>r.id===button.dataset.id);if(!record)return;clearError();if(button.dataset.action==='edit'){editing=record.id;for(const field of fields)form.elements[field].value=record[field];document.querySelector('#form-title').textContent='Sửa mục đã lưu';document.querySelector('#cancel').hidden=false;form.elements[fields[0]].focus();return;}if(button.dataset.action==='delete'){state.records=state.records.filter(r=>r.id!==record.id);if(editing===record.id)clearForm();}render();save('Đã cập nhật danh sách.');});
document.querySelector('#backup').addEventListener('click',()=>download(slug+'-backup.json',JSON.stringify(state,null,2)));
document.querySelector('#restore').addEventListener('click',()=>document.querySelector('#import-file').click());
document.querySelector('#import-file').addEventListener('change',async event=>{const file=event.target.files[0];if(!file)return;const started=revision;try {if(file.size>MAX_BACKUP_BYTES)throw Error('Bản sao vượt quá 16 MB.');const next=validateState(JSON.parse(await file.text()));if(started!==revision)throw Error('Dữ liệu đã thay đổi trong lúc đọc tệp. Hãy chọn lại bản sao khi đã sẵn sàng.');state=next;clearForm();clearError();render();save('Đã nhập bản sao JSON.');}catch(error){showError('Không nhập được: '+error.message);}finally{event.target.value='';}});
document.querySelector('#print').addEventListener('click',()=>window.print());

document.querySelector('#export-html').addEventListener('click',()=>download('faq-workshop.html',exportHTML(state.records),'text/html;charset=utf-8'));
document.querySelector('#export-ld').addEventListener('click',()=>download('faq-workshop.jsonld',jsonLD(state.records),'application/ld+json'));

render();
