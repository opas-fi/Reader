import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {build,preview,createServer} from 'vite';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const work=fs.mkdtempSync(path.resolve(root,'../workspace/quran-reader-artifacts/packaging/pages-'));
const keys=['VITE_BASE_PATH','READER_AUDIO_MODE','READER_AUDIO_LIBRARY','READER_COPY_AUDIO'];const previous=Object.fromEntries(keys.map(k=>[k,process.env[k]]));
const prefix='/quran-reader/';const results=[];
async function check(server,mode,development=false){
 const origin='http://127.0.0.1:'+server.httpServer.address().port;
 const get=(url,options)=>fetch(origin+prefix+url,{...options,signal:AbortSignal.timeout(10000)});
 const html=await(await get('')).text();assert.match(html,/<div id="root"/);assert.match(html,/href="\/quran-reader\/favicon/);
 if(!development){for(const match of html.matchAll(/(?:src|href)="(\/quran-reader\/assets\/[^"?]+)/g)){const r=await fetch(origin+match[1]);assert.equal(r.status,200);assert.doesNotMatch(await r.text(),/<!doctype html>/i);}}
 for(const file of ['data/chapters.json','data/verses/112.json','data/words/112.json','data/ayah-audio/7/112.json','ayah-audio-manifest.json']){const r=await get(file);assert.equal(r.status,200,file);assert.match(r.headers.get('content-type')??'',/json/);await r.json();}
 assert.equal((await get('favicon.svg')).status,200);
 for(const file of ['data/missing.json','audio/ayah/7/999999.mp3','package.json']){const r=await get(file);assert.equal(r.status,404,file);assert.doesNotMatch(await r.text(),/<!doctype html>/i);}
 const manifest=await(await get('ayah-audio-manifest.json')).json();
 if(mode==='provider')assert.deepEqual(manifest,{});
 else{const entry=manifest['7/112:2'];assert.ok(entry);const r=await get(entry.url.slice(1),{headers:{Range:'bytes=0-15'}});assert.equal(r.status,206);assert.match(r.headers.get('content-type')??'',/audio\/mpeg/);assert.equal((await r.arrayBuffer()).byteLength,16);}
 results.push({mode,development,base:prefix,passed:true});
}
try{
 for(const k of keys)delete process.env[k];process.env.VITE_BASE_PATH=prefix;
 for(const mode of ['bundled','provider','external']){
  process.env.READER_AUDIO_MODE=mode;if(mode==='external')process.env.READER_AUDIO_LIBRARY=path.join(root,'public/audio/ayah');else process.env.READER_AUDIO_LIBRARY='';
  const outDir=path.join(work,mode);await build({root,configLoader:'native',logLevel:'warn',build:{outDir,emptyOutDir:true}});
  const server=await preview({root,configLoader:'native',logLevel:'warn',build:{outDir},preview:{host:'127.0.0.1',port:0,strictPort:true}});
  try{await check(server,mode);}finally{server.httpServer.closeAllConnections();await new Promise(resolve=>server.httpServer.close(resolve));}
 }
 process.env.READER_AUDIO_LIBRARY='';process.env.READER_AUDIO_MODE='bundled';const dev=await createServer({root,configLoader:'native',logLevel:'warn',server:{host:'127.0.0.1',port:0,strictPort:true}});await dev.listen();try{await check(dev,'bundled',true);}finally{await dev.close();}
 fs.writeFileSync(path.resolve(root,'../workspace/quran-reader-artifacts/reports/pages-base-http.json'),JSON.stringify({createdAt:new Date().toISOString(),results},null,2));console.log(results);
}finally{for(const k of keys)if(previous[k]===undefined)delete process.env[k];else process.env[k]=previous[k];}
