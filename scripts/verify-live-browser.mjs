import {chromium} from '@playwright/test';
import {writeFile,mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {ideas} from '../data/ideas.mjs';
import {integratedTools} from '../src/model.mjs';
const root='https://shirmtry.github.io/huytking-ideas-100/';
const expectedCommit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const manifestResponse=await fetch(root+'data/build.json',{cache:'no-store',signal:AbortSignal.timeout(30000)});
if(!manifestResponse.ok)throw Error('Live build manifest HTTP '+manifestResponse.status);
const manifest=await manifestResponse.json();
if(manifest.commit!==expectedCommit)throw Error('Live commit '+manifest.commit+' does not match HEAD '+expectedCommit);
const entries=Object.entries(integratedTools),results=[];
if(JSON.stringify(manifest.tools)!==JSON.stringify(integratedTools))throw Error('Live tool inventory does not match source');
const legacy=new Set(['huytking-utm-builder','teleprompter-desk','broll-checklist','interview-cue-cards','continuity-notebook','story-beat-board','take-logbook','location-call-sheet','video-loop-planner','headline-ab-desk','landing-brief-builder','launch-calendar','audience-persona-cards','faq-workshop','positioning-matrix','email-subject-preview']);
const legacyBackup={'huytking-utm-builder':'#export-json','teleprompter-desk':'#backup','broll-checklist':'#export-json','interview-cue-cards':'#export-project','continuity-notebook':'#export-json','story-beat-board':'#export-json','take-logbook':'#export-json','location-call-sheet':'#export-json'};
const browser=await chromium.launch();
try{
 await Promise.all(Array.from({length:4},async(_,worker)=>{
  const context=await browser.newContext({viewport:{width:390,height:844}}),page=await context.newPage();
  for(let i=worker;i<entries.length;i+=4){
   const[slug,directory]=entries[i],errors=[];
   const listener=e=>errors.push(e.message);page.on('pageerror',listener);
   try{
    const response=await page.goto(root+'tools/'+directory+'/',{waitUntil:'networkidle',timeout:45000});
    if(response.status()!==200)throw Error('HTTP '+response.status());
    await page.locator('h1').first().waitFor({state:'visible'});
    if(!legacy.has(slug)){
     await page.locator('#run').waitFor({state:'visible'});
     const{spec}=await import('../tools/'+directory+'/core.mjs');
     if((await page.locator('h1').first().textContent()).trim()!==spec.title)throw Error('Wrong tool heading');
     await page.locator('#status[data-error="false"]').waitFor({state:'visible',timeout:10000});
     if(!(await page.locator('#output').textContent()).trim())throw Error('Empty computed output');
    }else{
     const ready=page.waitForEvent('download',{timeout:10000});
     await page.locator(legacyBackup[slug]||'#backup').click();
     const download=await ready,stream=await download.createReadStream(),chunks=[];
     for await(const chunk of stream)chunks.push(chunk);
     const text=Buffer.concat(chunks).toString('utf8');
     if(!text.trim())throw Error('Empty live backup');
     JSON.parse(text);
    }
    if(!await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))throw Error('Mobile horizontal overflow');
    if(errors.length)throw Error(errors.join('; '));
    results.push({slug,status:'pass',title:await page.title(),httpStatus:200});
   }catch(e){results.push({slug,status:'fail',error:e.message});}
   finally{page.off('pageerror',listener);}
   console.log(results.at(-1).status+' '+slug);
  }
  await context.close();
 }));
}finally{await browser.close();}
await mkdir('.tmp',{recursive:true});
await writeFile('.tmp/live-browser.json',JSON.stringify({checkedAt:new Date().toISOString(),commit:expectedCommit,url:root,results},null,2));
const failed=results.filter(r=>r.status!=='pass');
console.log('Live browser: '+(results.length-failed.length)+'/'+entries.length+' pass');
if(results.length!==ideas.length-2||failed.length)process.exitCode=1;
