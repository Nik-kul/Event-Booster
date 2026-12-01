import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../src/',import.meta.url));
const env=await readFile(new URL('../.env',import.meta.url),'utf8').catch(()=> '');
const key=process.env.TICKETMASTER_API_KEY||env.match(/^TICKETMASTER_API_KEY=(.*)$/m)?.[1]?.trim()||'';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.scss':'text/css; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const port=Number(process.env.PORT)||1234;
createServer(async(req,res)=>{try{
if(req.url==='/vendor/tui-pagination.js'){const content=await readFile(new URL('./vendor/tui-pagination.js',import.meta.url),'utf8');res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8'}).end(content+'\nexport default window.tui.Pagination;');return;}
const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
const file=resolve(root,`.${path==='/'?'/index.html':path}`);
if(!file.startsWith(resolve(root)+sep)){res.writeHead(403).end();return;}
let content=await readFile(file);
if(file.endsWith(`${sep}api.js`))content=content.toString().replace('process.env.TICKETMASTER_API_KEY',JSON.stringify(key));
if(file.endsWith(`${sep}pagination.js`))content=content.toString().replace("'tui-pagination'","'/vendor/tui-pagination.js'");
res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(content);
}catch{res.writeHead(404).end('Not found');}}).listen(port,'127.0.0.1',()=>console.log(`Event Booster: http://localhost:${port}`));
