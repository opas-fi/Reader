import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {readArchivedChapterData,verifyLegacyArchive} from './lib/legacy-data.js';
import {relocateLegacyData} from './relocate-legacy-data.mjs';
const base=path.resolve('../workspace/quran-reader-artifacts/legacy-data-probes');fs.mkdirSync(base,{recursive:true});
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
function fixture(){
 const root=fs.mkdtempSync(path.join(base,'case-')),archiveRoot=path.join(root,'archive'),files=[];
 for(const name of ['timings/7/1.json','timing-sources/7/1.json']){const bytes=Buffer.from('{"source":"original"}');for(const directory of [archiveRoot,path.join(root,'public/data')]){const file=path.join(directory,name);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,bytes);}files.push({path:name,bytes:bytes.length,sha256:hash(bytes)});}
 const manifest=Buffer.from(JSON.stringify({files}));fs.writeFileSync(path.join(archiveRoot,'MANIFEST.json'),manifest);fs.writeFileSync(path.join(root,'public/runtime.json'),'unchanged');return {root,options:{archiveRoot,manifestSha256:hash(manifest)}};
}
test('verifies original bytes, then removes only verified duplicates and preserves runtime data; rerun is safe',()=>{
 const {root,options}=fixture();assert.equal(verifyLegacyArchive(root,options).files.length,2);assert.equal(relocateLegacyData(root,options).candidateFiles,2);assert.ok(fs.existsSync(path.join(root,'public/data/timings/7/1.json')));
 const result=relocateLegacyData(root,{...options,apply:true});assert.equal(result.removedFiles,2);assert.equal(fs.readFileSync(path.join(root,'public/runtime.json'),'utf8'),'unchanged');assert.equal(relocateLegacyData(root,{...options,apply:true}).removedFiles,0);assert.equal(readArchivedChapterData(root,'timings/7/1.json',options).toString(),'{"source":"original"}');
});
test('rejects changed archives, changed public files and unknown files before removing anything',()=>{
 for(const target of ['archive/timings/7/1.json','public/data/timings/7/1.json','public/data/timings/7/extra.json']){const {root,options}=fixture();fs.writeFileSync(path.join(root,target),'changed');assert.throws(()=>relocateLegacyData(root,{...options,apply:true}),/identity mismatch|Unarchived/);assert.ok(fs.existsSync(path.join(root,'public/data/timing-sources/7/1.json')));}
});
test('rejects a changed manifest and unsafe/unknown archive paths',()=>{
 const {root,options}=fixture();assert.throws(()=>readArchivedChapterData(root,'../outside.json',options),/Invalid/);assert.throws(()=>readArchivedChapterData(root,'timings/7/2.json',options),/absent/);fs.appendFileSync(path.join(options.archiveRoot,'MANIFEST.json'),' ');assert.throws(()=>verifyLegacyArchive(root,options),/manifest identity/);
});
test('retained regression fixtures match their source receipt without needing the external archive',()=>{
 const root='src/test/fixtures/legacy-chapter',manifest=JSON.parse(fs.readFileSync(path.join(root,'MANIFEST.json')));
 for(const entry of manifest.files){const bytes=fs.readFileSync(path.join(root,entry.path));assert.equal(bytes.length,entry.bytes);assert.equal(hash(bytes),entry.sha256);}
});
