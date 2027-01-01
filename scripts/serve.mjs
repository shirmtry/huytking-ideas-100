import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
const root = resolve('dist'), port = Number(process.env.PORT || 4340);
const mime = {'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml'};
createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
  try{const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(path.split('/').some(p=>p.startsWith('.')))throw Error();const target=resolve(root,'.'+(path.endsWith('/')?path+'index.html':path));if(!target.startsWith(root+sep)||!(await stat(target)).isFile())throw Error();res.writeHead(200,{'Content-Type':mime[extname(target)]||'text/plain; charset=utf-8','Cache-Control':'no-store'});res.end(req.method==='HEAD'?undefined:await readFile(target));}catch{res.writeHead(404);res.end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log('Ideas: http://127.0.0.1:'+port));
