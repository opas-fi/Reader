import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {build,preview,createServer} from 'vite';
import {buildAyahAudioManifest} from '../ayah-audio-manifest.ts';
import {isRuntimePublicAsset} from '../audio-packaging.ts';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const base=path.resolve(root,'../workspace/quran-reader-artifacts/packaging');fs.mkdirSync(base,{recursive:true});
const runRoot=fs.mkdtempSync(path.join(base,'verified-')),library=path.join(runRoot,'library');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const walk=directory=>fs.readdirSync(directory,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(path.join(directory,entry.name)):[path.join(directory,entry.name)]);
const keys=['READER_AUDIO_MODE','READER_AUDIO_LIBRARY','READER_COPY_AUDIO'];
const previous=Object.fromEntries(keys.map(key=>[key,process.env[key]]));
let requests=0;
async function get(baseUrl,url,options={}){requests++;return fetch(baseUrl+url,{...options,signal:AbortSignal.timeout(10000)});}
async function inMode(mode,run){
 for(const key of keys)delete process.env[key];
 if(mode==='legacy-no-copy')process.env.READER_COPY_AUDIO='false';else process.env.READER_AUDIO_MODE=mode;
 if(mode==='external')process.env.READER_AUDIO_LIBRARY=library;
 return run();
}
try{
 for(const file of ['7/001001.mp3','7/112002.mp3'])for(const suffix of ['', '.source.json']){
  const from=path.join(root,'public/audio/ayah',file+suffix),to=path.join(library,file+suffix);
  if(!fs.existsSync(from))throw Error('Packaging tests require the verified local 1:1 and 112:2 Mishari pilot. Run the documented download:audio:ayah command.');
  fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(from,to);
 }
 const results=[],assetHashes=[];
 for(const mode of ['bundled','provider','external','legacy-no-copy'])await inMode(mode,async()=>{
  const output=path.resolve(runRoot,mode),local=path.relative(runRoot,output);
  if(!local||local.startsWith('..')||path.isAbsolute(local))throw Error('Unsafe packaging output directory');
  await build({root,configLoader:'native',logLevel:'warn',build:{outDir:output,emptyOutDir:true}});
  const manifest=JSON.parse(fs.readFileSync(path.join(output,'ayah-audio-manifest.json'))),expected=mode==='bundled'?buildAyahAudioManifest(root):mode==='external'?buildAyahAudioManifest(root,library):{};
  assert.deepEqual(manifest,expected);
  for(const relative of ['data/timings','data/timing-sources','recording-manifest.json','audio-inventory.json'])assert.equal(fs.existsSync(path.join(output,relative)),false,'Obsolete asset packed: '+relative);
  assert.equal(fs.existsSync(path.join(output,'audio')),mode==='bundled');
  const scripts=walk(path.join(output,'assets')).map(file=>({name:path.basename(file),sha256:hash(fs.readFileSync(file))}));assetHashes.push(scripts);
  // Legacy compatibility needs the same safe artifact, not a duplicate HTTP traversal.
  if(mode==='legacy-no-copy'){results.push({mode,entries:Object.keys(manifest).length,httpChecks:0});return;}
  const server=await preview({root,configLoader:'native',logLevel:'warn',build:{outDir:output},preview:{host:'127.0.0.1',port:0,strictPort:true}});
  const address=server.httpServer.address(),baseUrl='http://127.0.0.1:'+address.port,before=requests;
  try{
   const files=walk(output);
   for(let offset=0;offset<files.length;offset+=8)await Promise.all(files.slice(offset,offset+8).map(async file=>{
    const relative=path.relative(output,file).replaceAll('\\','/'),response=await get(baseUrl,'/'+relative);
    assert.equal(response.status,200,relative);assert.equal(hash(Buffer.from(await response.arrayBuffer())),hash(fs.readFileSync(file)),relative);
    if(relative.endsWith('.json'))assert.match(response.headers.get('content-type')??'',/application\/json/);
   }));
   // Every copied source asset must be byte-identical, including all runtime JSON and local receipts.
   for(const source of walk(path.join(root,'public'))){const relative=path.relative(path.join(root,'public'),source).replaceAll('\\','/');if(isRuntimePublicAsset(relative,mode))assert.equal(hash(fs.readFileSync(path.join(output,relative))),hash(fs.readFileSync(source)),relative);}
   for(const entry of Object.values(manifest)){
    const relative=entry.url.slice('/audio/ayah/'.length),source=path.join(mode==='external'?library:path.join(root,'public/audio/ayah'),relative),bytes=fs.readFileSync(source);
    const full=await get(baseUrl,entry.url);assert.equal(full.status,200);assert.match(full.headers.get('content-type')??'',/audio\/mpeg/);assert.equal(hash(Buffer.from(await full.arrayBuffer())),entry.sha256);
    const head=await get(baseUrl,entry.url,{method:'HEAD'});assert.equal(head.status,200);assert.equal(Number(head.headers.get('content-length')),bytes.length);
    const range=await get(baseUrl,entry.url,{headers:{Range:'bytes=0-15'}});assert.equal(range.status,206);assert.equal(range.headers.get('content-range'),`bytes 0-15/${bytes.length}`);assert.deepEqual(Buffer.from(await range.arrayBuffer()),bytes.subarray(0,16));
   }
   for(const url of ['/data/timings/7/1.json','/data/timing-sources/7/1.json','/data/missing.json','/recording-manifest.json','/audio-inventory.json','/audio/ayah/7/999999.mp3','/package.json?import']){const response=await get(baseUrl,url);assert.equal(response.status,404,url);assert.doesNotMatch(await response.text(),/<html|<!doctype/i);}
   const index=fs.readFileSync(path.join(output,'index.html'),'utf8');assert.match(index,/\/assets\//);assert.match(index,/href="\//);
   results.push({mode,entries:Object.keys(manifest).length,httpChecks:requests-before,files:files.length});
  }finally{server.httpServer.closeAllConnections();await new Promise(done=>server.httpServer.close(done));}
 });
 for(const assets of assetHashes)assert.deepEqual(assets,assetHashes[0],'Audio packaging changed the application JS/CSS');
 let devModuleImports=false;
 await inMode('bundled',async()=>{
  const previousNodeEnv=process.env.NODE_ENV;process.env.NODE_ENV='development';
  let server;
  try{
   server=await createServer({root,configLoader:'native',logLevel:'warn',server:{host:'127.0.0.1',port:0,strictPort:true}});await server.listen();
   const baseUrl='http://127.0.0.1:'+server.httpServer.address().port;
   const module=await get(baseUrl,'/package.json?import');assert.equal(module.status,200);assert.match(module.headers.get('content-type')??'',/javascript/);assert.match(await module.text(),/export/);
   const app=await get(baseUrl,'/src/App.tsx');assert.equal(app.status,200);assert.match(app.headers.get('content-type')??'',/javascript/);assert.match(await app.text(),/package\.json\?import/);
   const catalog=await get(baseUrl,'/data/chapters.json');assert.equal(catalog.status,200);assert.match(catalog.headers.get('content-type')??'',/application\/json/);assert.equal((await catalog.json()).length,114);
   const manifest=await get(baseUrl,'/ayah-audio-manifest.json');assert.equal(manifest.status,200);assert.deepEqual(await manifest.json(),buildAyahAudioManifest(root));
   assert.equal((await get(baseUrl,'/data/missing.json?import')).status,404);devModuleImports=true;
  }finally{if(server)await server.close();if(previousNodeEnv===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=previousNodeEnv;}
 });
 const reports=path.resolve(root,'../workspace/quran-reader-artifacts/reports');fs.mkdirSync(reports,{recursive:true});
 const report={createdAt:new Date().toISOString(),runRoot,results,requests,compiledAssetsIdentical:true,rootHostingVerified:true,devModuleImports};
 fs.writeFileSync(path.join(reports,'r15-packaging.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{
 for(const key of keys){if(previous[key]===undefined)delete process.env[key];else process.env[key]=previous[key];}
}
