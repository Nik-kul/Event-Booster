import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
for(const f of ['src/js/index.js','src/js/api.js','src/js/demo.js','src/js/modal.js','src/js/pagination.js','src/js/render.js','src/js/storage.js','scripts/preview.mjs']){
const code=await readFile(f,'utf8');const result=spawnSync(process.execPath,['--input-type=module','--check'],{input:code,encoding:'utf8'});assert.equal(result.status,0,result.stderr);
}
const code=await readFile('src/js/api.js','utf8');const api=await import('data:text/javascript;base64,'+Buffer.from(code.replace('process.env.TICKETMASTER_API_KEY','"test-key"')).toString('base64'));
let requested;
globalThis.fetch=async url=>{requested=new URL(url);return {ok:true,json:async()=>({page:{totalPages:4}})}};
await api.getEvents({keyword:'Atlas Weekend',country:'UA',attractionId:'',page:2});
assert.equal(requested.pathname,'/discovery/v2/events.json');assert.equal(requested.searchParams.get('apikey'),'test-key');assert.equal(requested.searchParams.get('keyword'),'Atlas Weekend');assert.equal(requested.searchParams.get('countryCode'),'UA');assert.equal(requested.searchParams.get('page'),'2');assert.equal(requested.searchParams.get('size'),'20');assert.equal(requested.searchParams.has('attractionId'),false);
await api.getEvents({attractionId:'artist123',page:0});assert.equal(requested.searchParams.get('attractionId'),'artist123');await api.getEvent('event123');assert.equal(requested.pathname,'/discovery/v2/events/event123.json');
globalThis.fetch=async()=>({ok:false,status:429});await assert.rejects(api.getEvent('event123'),/429/);
console.log('PASS: JS syntax, API search, country, pagination, artist filter, details and error handling (mock).');
