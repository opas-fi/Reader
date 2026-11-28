import {test} from 'node:test';
import {deploymentBase} from '../deployment-base.ts';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createServer} from 'node:http';
import {audioPackaging,packagedAudioManifest,isRuntimePublicAsset} from '../audio-packaging.ts';
import {externalAudioMount,rejectMissingReaderAsset} from '../preview-assets.ts';
const base=path.resolve('../workspace/quran-reader-artifacts/packaging-probes');fs.mkdirSync(base,{recursive:true});
const fixture=()=>fs.mkdtempSync(path.join(base,'case-'));
async function served(handler,run){const server=createServer((req,res)=>handler(req,res,()=>res.end('existing')));await new Promise(done=>server.listen(0,'127.0.0.1',done));try{await run('http://127.0.0.1:'+server.address().port);}finally{server.closeAllConnections();await new Promise(done=>server.close(done));}}
test('uses explicit safe modes, keeps legacy no-copy as provider-only and rejects contradictory or unsupported settings',()=>{
 const root=fixture();assert.equal(audioPackaging(root,{}).mode,'bundled');assert.equal(audioPackaging(root,{READER_COPY_AUDIO:'false'}).mode,'provider');assert.deepEqual(packagedAudioManifest(root,audioPackaging(root,{READER_COPY_AUDIO:'false'})),{});
 for(const env of [{READER_AUDIO_MODE:'typo'},{READER_AUDIO_LIBRARY:root},{READER_AUDIO_MODE:'external'},{READER_AUDIO_MODE:'external',READER_AUDIO_LIBRARY:path.join(root,'missing')},{READER_AUDIO_MODE:'bundled',READER_COPY_AUDIO:'false'}])assert.throws(()=>audioPackaging(root,env));
 assert.throws(()=>packagedAudioManifest(root,audioPackaging(root,{READER_AUDIO_MODE:'external',READER_AUDIO_LIBRARY:root})),/no verified/);
});
test('provider-only packaging ignores broken local files, while bundled verification rejects them',()=>{
 const root=fixture(),lib=path.join(root,'public/audio/ayah/7');fs.mkdirSync(lib,{recursive:true});fs.writeFileSync(path.join(lib,'bad.mp3'),'invalid');assert.deepEqual(packagedAudioManifest(root,audioPackaging(root,{READER_AUDIO_MODE:'provider'})),{});assert.throws(()=>packagedAudioManifest(root,audioPackaging(root,{})),/Unexpected/);
});
test('never copies historical data/audio or stale generated manifests, and preserves current runtime metadata',()=>{
 for(const mode of ['bundled','external','provider']){for(const file of ['data/timings/7/1.json','data/timing-sources/7/1.json','recording-manifest.json','audio-inventory.json','ayah-audio-manifest.json','audio/old-reciter/1.mp3'])assert.equal(isRuntimePublicAsset(file,mode),false);for(const file of ['','data/words/1.json','data/ayah-audio/7/1.json','favicon.svg'])assert.equal(isRuntimePublicAsset(file,mode),true);assert.equal(isRuntimePublicAsset('audio/ayah/7/001001.mp3',mode),mode==='bundled');}
});
test('missing reader assets return HTTP errors instead of SPA HTML, preserving existing assets and reader routes',async()=>{
 const root=fixture();fs.mkdirSync(path.join(root,'data'));fs.writeFileSync(path.join(root,'data/real.json'),'{}');await served(rejectMissingReaderAsset(root),async url=>{for(const file of ['/data/missing.json','/data','/recording-manifest.json','/assets/missing.js','/data/%2e%2e%2f%2e%2e%2fsecret']){const response=await fetch(url+file);assert.equal(response.status,404);}assert.equal((await fetch(url+'/data/%ZZ')).status,400);assert.equal(await(await fetch(url+'/data/real.json')).text(),'existing');assert.equal(await(await fetch(url+'/')).text(),'existing');});
});
test('external preview serves only declared MP3s with correct full, HEAD, open, suffix and byte-range responses',async()=>{
 const root=fixture(),bytes=Buffer.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ');fs.mkdirSync(path.join(root,'7'));fs.writeFileSync(path.join(root,'7/001001.mp3'),bytes);const manifest={'7/1:1':{url:'/audio/ayah/7/001001.mp3',providerUrl:'https://example.test/1.mp3',sha256:'verified-at-startup'}};
 await served(externalAudioMount(root,()=>manifest),async url=>{const full=await fetch(url+'/7/001001.mp3');assert.equal(full.status,200);assert.equal(full.headers.get('content-type'),'audio/mpeg');assert.deepEqual(Buffer.from(await full.arrayBuffer()),bytes);const head=await fetch(url+'/7/001001.mp3',{method:'HEAD'});assert.equal(head.headers.get('content-length'),'26');assert.equal((await head.arrayBuffer()).byteLength,0);
  for(const [range,body,contentRange] of [['bytes=2-5','CDEF','bytes 2-5/26'],['bytes=24-','YZ','bytes 24-25/26'],['bytes=-3','XYZ','bytes 23-25/26'],['bytes=0-999','ABCDEFGHIJKLMNOPQRSTUVWXYZ','bytes 0-25/26']]){const response=await fetch(url+'/7/001001.mp3',{headers:{Range:range}});assert.equal(response.status,206);assert.equal(response.headers.get('content-range'),contentRange);assert.equal(await response.text(),body);}
  for(const range of ['bytes=','bytes=-','bytes=-0','bytes=9-2','bytes=99-','bytes=0-1,4-5','bytes=9007199254740992-','bytes=0-9007199254740992'])assert.equal((await fetch(url+'/7/001001.mp3',{headers:{Range:range}})).status,416);
  assert.equal((await fetch(url+'/7/001001.mp3',{method:'POST'})).status,405);assert.equal((await fetch(url+'/7/001002.mp3')).status,404);assert.equal((await fetch(url+'/7/001001.mp3.source.json')).status,404);fs.unlinkSync(path.join(root,'7/001001.mp3'));assert.equal((await fetch(url+'/7/001001.mp3')).status,404);
 });
});
test('development permits Vite source JSON imports without weakening public-asset or production checks',async()=>{
 const root=fixture();await served(rejectMissingReaderAsset(root,true),async url=>{assert.equal(await(await fetch(url+'/package.json?import')).text(),'existing');assert.equal((await fetch(url+'/package.json')).status,404);assert.equal((await fetch(url+'/data/missing.json?import')).status,404);});await served(rejectMissingReaderAsset(root),async url=>{assert.equal((await fetch(url+'/package.json?import')).status,404);});
});

test('deployment base accepts root and directory prefixes and rejects ambiguous or unsafe values',()=>{
 for(const [input,expected]of [[undefined,'/'],['/','/'],['/quran-reader/','/quran-reader/'],['/nested/reader_2/','/nested/reader_2/']])assert.equal(deploymentBase(input),expected);
 for(const input of ['', '.', './','reader','/reader','//','/../','/a.b/','https://example.test/','/a?b/','/a#b/','/a%20b/'])assert.throws(()=>deploymentBase(input),/VITE_BASE_PATH/);
});

test('an empty inherited audio-library override uses the verified public library in bundled mode',()=>{
 const root=fixture();assert.deepEqual(audioPackaging(root,{READER_AUDIO_MODE:'bundled',READER_AUDIO_LIBRARY:''}),audioPackaging(root,{READER_AUDIO_MODE:'bundled'}));
});
