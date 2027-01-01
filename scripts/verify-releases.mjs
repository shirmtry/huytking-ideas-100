import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile, writeFile } from 'node:fs/promises';
import { ideas } from '../data/ideas.mjs';
import { releaseLocation } from '../src/model.mjs';
const exec = promisify(execFile);
const old = [
  ['huytking-diff-studio','So sánh văn bản và mã nguồn','Lập trình & giao diện','So sánh dòng, từ và ký tự; tải bản vá từ hai bản văn bản.'],
  ['huytking-mindmap','Sơ đồ ý tưởng từ dàn ý','Tài liệu & tri thức','Biến dàn ý thành sơ đồ cây tương tác và xuất SVG.'],
  ['huytking-chart-studio','Biểu đồ từ CSV','Dữ liệu & thời gian','Chọn cột dữ liệu, tạo biểu đồ và xuất PNG.'],
  ['huytking-palette-studio','Bảng màu và độ tương phản','Thiết kế web','Phối bảng màu, đối chiếu độ tương phản và xuất CSS.'],
  ['huytking-code-cards','Ảnh chia sẻ đoạn mã','Lập trình & giao diện','Tạo ảnh đoạn code có tô màu cú pháp và lưu PNG.'],
  ['huytking-pdf-toolbox','Ghép, tách và xoay PDF','Tài liệu & tri thức','Xử lý tài liệu PDF tại trình duyệt, không tải tài liệu lên server.'],
  ['huytking-kanban','Bảng công việc Kanban','Nhóm & cộng đồng','Kéo thả việc, ghi hạn chót và sao lưu dữ liệu tại thiết bị.']
].map(([slug,title,category,summary])=>({slug,title,category,summary,batch:'previous'}));
const candidates = [...old,...ideas], selected = process.argv.slice(2);
if(!selected.length) throw Error('Pass repository slugs to verify');
const existing = JSON.parse(await readFile('data/completed.json','utf8'));
const releases = new Map(existing.map(item=>[item.slug,item]));
const apiCache = new Map();
let collectionManifest;
const gh = args => { const key=JSON.stringify(args); if(!apiCache.has(key))apiCache.set(key,exec('gh',args,{encoding:'utf8',maxBuffer:2e6}).then(result=>JSON.parse(result.stdout))); return apiCache.get(key); };
const results = await Promise.all(selected.map(async slug=>{
  try {
    const brief = candidates.find(item=>item.slug===slug); if(!brief)throw Error('Unknown project');
    const location = releaseLocation(slug), repository = location.repository;
    const [repo,runs,branch,deployments] = await Promise.all([gh(['repo','view','shirmtry/'+repository,'--json','isPrivate,url']),gh(['api','repos/shirmtry/'+repository+'/actions/runs?branch=main&per_page=1']),gh(['api','repos/shirmtry/'+repository+'/branches/main']),gh(['api','repos/shirmtry/'+repository+'/deployments?environment=github-pages&per_page=5'])]);
    if(repo.isPrivate) throw Error('Repository is private');
    const latest = runs.workflow_runs[0];
    if(!latest || latest.status!=='completed' || latest.conclusion!=='success' || latest.head_sha!==branch.commit.sha)throw Error('Latest CI has not succeeded at the public HEAD');
    if(repository==='huytking-ideas-100') {
      collectionManifest ??= fetch('https://shirmtry.github.io/huytking-ideas-100/data/build.json', {signal:AbortSignal.timeout(25000),cache:'no-store'}).then(response=>{if(!response.ok)throw Error('Missing deployed build manifest');return response.json();});
      const manifest=await collectionManifest;
      if(manifest.commit!==latest.head_sha || manifest.tools?.[slug]!==location.path.split('/')[2])throw Error('Live build manifest does not match public HEAD and tool');
    }
    const deployment=deployments.find(item=>item.sha===branch.commit.sha && item.environment==='github-pages');
    if(!deployment)throw Error('No Pages deployment matches the public HEAD');
    const statuses=await gh(['api','repos/shirmtry/'+repository+'/deployments/'+deployment.id+'/statuses']);
    if(statuses[0]?.state!=='success')throw Error('Pages deployment is not successful');
    const website='https://shirmtry.github.io/'+location.path;
    const response=await fetch(website,{signal:AbortSignal.timeout(25000),redirect:'error'});
    if(response.status!==200)throw Error('Website returned '+response.status);
    const html=await response.text();if(!/<html[\s>]/i.test(html)||!/<title>/i.test(html))throw Error('Unexpected website response');
    const record={...brief,status:'done',repo:repo.url,website,verifiedAt:new Date().toISOString(),commit:latest.head_sha,ciConclusion:latest.conclusion,ciUrl:latest.html_url,httpStatus:200,deploymentConclusion:statuses[0].state,deploymentCommit:deployment.sha,deploymentId:deployment.id};
    return {slug,record};
  }catch(error){return {slug,error:error.message};}
}));
for(const result of results){if(result.record)releases.set(result.slug,result.record);console.log(JSON.stringify(result.record?{slug:result.slug,status:'verified',commit:result.record.commit}:result));}
await writeFile('data/completed.json',JSON.stringify([...releases.values()],null,2)+'\n');
if(results.some(result=>result.error))process.exitCode=1;
