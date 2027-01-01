import { writeFile, mkdir } from 'node:fs/promises';
import { integratedTools } from '../src/model.mjs';
const live=process.argv.includes('--live');
const selected=process.argv.slice(2).filter(arg=>arg!=='--live');
const slugs=selected.length?selected:Object.keys(integratedTools);
if(slugs.some(slug=>!Object.hasOwn(integratedTools,slug)))throw Error('Unknown integrated tool');
const root=live?'https://shirmtry.github.io/huytking-ideas-100/':'http://127.0.0.1:4340/';
const results=[];
for(let index=0;index<slugs.length;index+=6){
  results.push(...await Promise.all(slugs.slice(index,index+6).map(async slug=>{
    const url=root+'tools/'+integratedTools[slug]+'/';
    try { const response=await fetch(url,{method:'HEAD',redirect:'error',signal:AbortSignal.timeout(30000)});return {slug,url,status:response.status,html:/text\/html/i.test(response.headers.get('content-type')||'')}; }
    catch(error){return {slug,url,status:0,error:error.message};}
  })));
}
await mkdir('.tmp',{recursive:true});
await writeFile('.tmp/smoke-'+(live?'live':'local')+'.json',JSON.stringify({checkedAt:new Date().toISOString(),results},null,2)+'\n');
for(const row of results)console.log(row.status+' '+row.url);
if(results.some(row=>row.status!==200||!row.html))process.exitCode=1;
else console.log('Verified '+results.length+'/'+results.length+' tools: HTTP 200 HTML.');
