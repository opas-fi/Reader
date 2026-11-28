import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,unlinkSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileManifest,sourceManifest,assertIdentity,writeReceipt} from './release-identity.mjs';
const base=resolve('../workspace/quran-reader-artifacts/identity-probes');mkdirSync(base,{recursive:true});
test('detects changed bytes, added files and removed files, and accepts unchanged files',()=>{
 const root=mkdtempSync(resolve(base,'case-'));writeFileSync(resolve(root,'asset.txt'),'one');const before=fileManifest(root);assert.equal(before['asset.txt'].bytes,3);assertIdentity(before,fileManifest(root));
 writeFileSync(resolve(root,'asset.txt'),'two');assert.throws(()=>assertIdentity(before,fileManifest(root)),/asset.txt/);
 writeFileSync(resolve(root,'asset.txt'),'one');writeFileSync(resolve(root,'extra.txt'),'extra');assert.throws(()=>assertIdentity(before,fileManifest(root)),/extra.txt/);unlinkSync(resolve(root,'extra.txt'));unlinkSync(resolve(root,'asset.txt'));assert.throws(()=>assertIdentity(before,fileManifest(root)),/asset.txt/);
});
test('captures source/config and nested public assets without dependencies, then writes the tested version receipt',()=>{
 const root=mkdtempSync(resolve(base,'case-'));for(const dir of ['src','e2e','scripts','public','docs','node_modules'])mkdirSync(resolve(root,dir));writeFileSync(resolve(root,'package.json'),JSON.stringify({version:'0.4.0'}));writeFileSync(resolve(root,'src','reader.ts'),'reader');writeFileSync(resolve(root,'node_modules','ignored'),'dependency');writeFileSync(resolve(root,'public','audio.mp3'),'media');const source=sourceManifest(root);assert.ok(source['src/reader.ts']);assert.ok(source['public/audio.mp3']);assert.ok(source['package.json']);assert.equal(source['node_modules/ignored'],undefined);const file=resolve(root,'receipt.json');writeReceipt(root,file,source,{'index.html':{sha256:'tested',bytes:6}});const saved=JSON.parse(readFileSync(file));assert.equal(saved.version,'0.4.0');assert.deepEqual(saved.source,source);assert.equal(saved.built['index.html'].sha256,'tested');
});

test('required release receipt failure propagates regardless of optional cache export configuration',()=>{
 const root=mkdtempSync(resolve(base,'required-'));writeFileSync(resolve(root,'package.json'),JSON.stringify({version:'0.4.0'}));writeFileSync(resolve(root,'blocked'),'a file cannot be a parent directory');
 const previous=process.env.READER_CACHE_REPORT;process.env.READER_CACHE_REPORT='optional/cache.json';
 try{assert.throws(()=>writeReceipt(root,resolve(root,'blocked/receipt.json'),{},{}),error=>typeof error.code==='string');}
 finally{if(previous===undefined)delete process.env.READER_CACHE_REPORT;else process.env.READER_CACHE_REPORT=previous;}
});
