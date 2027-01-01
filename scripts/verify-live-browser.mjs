import {chromium,expect} from '@playwright/test';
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
const entries=Object.entries(integratedTools),results=[],workerErrors=[];
if(JSON.stringify(manifest.tools)!==JSON.stringify(integratedTools))throw Error('Live tool inventory does not match source');
const legacy=new Set(['huytking-utm-builder','teleprompter-desk','broll-checklist','interview-cue-cards','continuity-notebook','story-beat-board','take-logbook','location-call-sheet','video-loop-planner','headline-ab-desk','landing-brief-builder','launch-calendar','audience-persona-cards','faq-workshop','positioning-matrix','email-subject-preview']);
const legacyBackup={'huytking-utm-builder':'#export-json','teleprompter-desk':'#backup','broll-checklist':'#export-json','interview-cue-cards':'#export-project','continuity-notebook':'#export-json','story-beat-board':'#export-json','take-logbook':'#export-json','location-call-sheet':'#export-json'};
const liveScript='Live release verification checks that this script can be edited and downloaded as a complete backup.';
const liveBrief={title:'Live release verification',audience:'People creating a landing page brief',problem:'Release checks need a complete saved brief',solution:'Create and download a brief using the public interface',evidence:'The live page and exported backup are checked together',cta:'Review the release',ctaUrl:'https://example.com/release-check'};
async function prepareLegacy(page,slug){
 if(slug==='huytking-utm-builder'){
  await page.locator('#urls').fill('https://example.com/release-check?ref=live#backup');
  await page.locator('#source').fill('release_audit');
  await page.locator('#medium').fill('verification');
  await page.locator('#campaign').fill('live_release');
  await page.locator('#campaign-form button[type="submit"]').click();
  await expect(page.locator('#results')).toContainText('utm_source=release_audit');
  await page.locator('#save-all').click();
  await expect(page.locator('#library-count')).toHaveText('1');
 }else if(slug==='teleprompter-desk'){
  await page.locator('#title').fill('Live release verification');
  await page.locator('#script').fill(liveScript);
  await expect(page.locator('#reader')).toHaveText(liveScript);
 }else if(slug==='landing-brief-builder'){
  for(const[key,value]of Object.entries(liveBrief))await page.locator('#'+key).fill(value);
  await page.locator('#form button[type="submit"]').click();
  await expect(page.locator('#count')).toHaveText('1');
  await expect(page.locator('#cards')).toContainText(liveBrief.solution);
 }
}
async function checkLegacyBackup(page,slug){
 await prepareLegacy(page,slug);
 const button=page.locator(legacyBackup[slug]||'#backup');
 await expect(button).toBeVisible({timeout:10000});
 await expect(button).toBeEnabled({timeout:10000});
 const [download]=await Promise.all([
  page.waitForEvent('download',{timeout:10000}),
  button.click({timeout:10000})
 ]);
 const stream=await download.createReadStream();
 if(!stream)throw Error('Live backup download did not provide a readable stream');
 const chunks=[];
 for await(const chunk of stream)chunks.push(chunk);
 const text=Buffer.concat(chunks).toString('utf8');
 if(!text.trim())throw Error('Empty live backup');
 const backup=JSON.parse(text);
 if(slug==='huytking-utm-builder'){
  expect(backup.version).toBe(1);
  expect(backup.links).toHaveLength(1);
  const link=new URL(backup.links[0].url);
  expect(link.searchParams.get('utm_source')).toBe('release_audit');
  expect(link.searchParams.get('ref')).toBe('live');
  expect(link.hash).toBe('#backup');
 }else if(slug==='teleprompter-desk'){
  expect(backup).toMatchObject({format:'huytking-teleprompter',version:1,title:'Live release verification',text:liveScript});
 }else if(slug==='landing-brief-builder'){
  expect(backup).toEqual(liveBrief);
 }
}
const browser=await chromium.launch();
try{
 const workers=await Promise.allSettled(Array.from({length:4},async(_,worker)=>{
  const context=await browser.newContext({viewport:{width:390,height:844}}),page=await context.newPage();
  page.setDefaultTimeout(15000);
  try{
  for(let i=worker;i<entries.length;i+=4){
   const[slug,directory]=entries[i],errors=[];
   let result;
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
     await checkLegacyBackup(page,slug);
    }
    if(!await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))throw Error('Mobile horizontal overflow');
    if(errors.length)throw Error(errors.join('; '));
    result={slug,status:'pass',title:await page.title(),httpStatus:200};
   }catch(e){result={slug,status:'fail',error:e.message};}
   finally{page.off('pageerror',listener);}
   results.push(result);
   console.log(JSON.stringify(result));
  }
  }finally{await context.close();}
 }));
 for(let worker=0;worker<workers.length;worker++){
  if(workers[worker].status==='fulfilled')continue;
  const error='Live browser worker failed: '+workers[worker].reason?.message;
  workerErrors.push({worker,error});console.log(JSON.stringify({worker,status:'fail',error}));
  for(let i=worker;i<entries.length;i+=4){
   const[slug]=entries[i];
   if(results.some(result=>result.slug===slug))continue;
   const result={slug,status:'fail',error};results.push(result);console.log(JSON.stringify(result));
  }
 }
}finally{await browser.close();}
await mkdir('.tmp',{recursive:true});
await writeFile('.tmp/live-browser.json',JSON.stringify({checkedAt:new Date().toISOString(),commit:expectedCommit,url:root,results,workerErrors},null,2));
const failed=results.filter(r=>r.status!=='pass');
console.log('Live browser: '+(results.length-failed.length)+'/'+entries.length+' pass');
if(results.length!==ideas.length-2||failed.length||workerErrors.length)process.exitCode=1;
