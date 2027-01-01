import { mkdir, copyFile, writeFile, readFile, cp, rm, access } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { resolve, relative, sep } from 'node:path';
import { ideas } from '../data/ideas.mjs';
import { pendingIdeas, isReleased, integratedTools } from '../src/model.mjs';
if (ideas.length !== 100 || new Set(ideas.map(i => i.slug)).size !== 100) throw Error('Expected exactly 100 unique ideas');
const completed = JSON.parse(await readFile(new URL('../data/completed.json', import.meta.url), 'utf8'));
const releases = new Map(completed.filter(isReleased).map(i => [i.slug, i]));
const merged = ideas.map(i => releases.has(i.slug) ? { ...i, ...releases.get(i.slug), status: 'done' } : i);
const buildRoot = resolve('.'), destination = resolve(buildRoot, 'dist');
if (relative(buildRoot, destination) !== 'dist' || !destination.startsWith(buildRoot + sep)) throw Error('Unsafe build destination');
await rm(destination, { recursive: true, force: true });
for (const dir of ['dist/src', 'dist/data']) await mkdir(dir, { recursive: true });
for (const file of ['index.html','icon.svg','LICENSE']) await copyFile(file, 'dist/' + file);
for (const file of ['main.mjs','model.mjs','style.css']) await copyFile('src/' + file, 'dist/src/' + file);
await writeFile('dist/data/ideas.json', JSON.stringify(merged, null, 2) + '\n');
await copyFile('data/completed.json', 'dist/data/completed.json');
await copyFile('data/exclusions.json', 'dist/data/exclusions.json');
let sourceCommit = null;
try { sourceCommit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(); } catch {}
await writeFile('dist/data/build.json', JSON.stringify({ commit: sourceCommit, builtAt: new Date().toISOString(), tools: integratedTools }, null, 2) + String.fromCharCode(10));
await writeFile('dist/.nojekyll', '');
await mkdir('dist/tools',{recursive:true});
await cp('tools/_shared', 'dist/tools/_shared', { recursive: true });
for (const name of Object.values(integratedTools)) {
  const source = resolve('tools', name);
  const hasBuild = await access(resolve(source, 'scripts/build.mjs')).then(() => true, () => false);
  if (hasBuild) {
    execFileSync(process.execPath,['scripts/build.mjs'],{cwd:source,stdio:'inherit'});
    await cp(resolve(source, 'dist'), resolve('dist/tools', name), {recursive:true});
  } else {
    await access(resolve(source, 'index.html'));
    await cp(source, resolve('dist/tools', name), {recursive:true, filter: path => !['node_modules','tests','.git','dist'].includes(path.split(sep).at(-1))});
  }
}
const md = '# 100 ý tưởng mới · 01/01/2027\n\nDanh sách tự biên soạn. Các mục đã xuất bản được rút khỏi hàng chờ trên website.\n\n' + [...new Set(ideas.map(i=>i.category))].map(category => '## ' + category + '\n\n' + merged.filter(i=>i.category===category).map(i => '- **' + i.id + ' — ' + i.title + '** (' + (i.status==='done' ? 'Đã xong' : i.status==='building' ? 'Đang xây' : 'Hàng chờ') + ')\n  ' + i.summary + '\n  Repo dự kiến: ' + i.slug + (i.repo ? '\n  Repo public: ' + i.repo + '\n  Website: ' + i.website : '')).join('\n\n')).join('\n\n') + '\n';
await writeFile('IDEAS.md', md);
console.log('Built 100 new ideas; ' + pendingIdeas(merged, completed).length + ' pending, ' + releases.size + ' published tools.');
