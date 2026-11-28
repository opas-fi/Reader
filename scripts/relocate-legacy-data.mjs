import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {verifyLegacyArchive} from './lib/legacy-data.js';
import {fileManifest,assertIdentity} from './release-identity.mjs';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
function inside(root,target){const relative=path.relative(root,target);if(!relative||relative.startsWith('..')||path.isAbsolute(relative))throw Error('Unsafe relocation path: '+target);}
export function relocateLegacyData(root,{apply=false,...options}={}){
 root=fs.realpathSync(root);
 const archive=verifyLegacyArchive(root,options),publicRoot=path.join(root,'public');
 const expected=new Map(archive.files.map(entry=>[entry.path,entry]));
 const files=[],directories=[];
 function scan(directory){
  if(!fs.existsSync(directory))return;
  inside(root,fs.realpathSync(directory));directories.push(directory);
  for(const entry of fs.readdirSync(directory,{withFileTypes:true})){
   const file=path.join(directory,entry.name);if(entry.isSymbolicLink())throw Error('Relocation refuses symbolic links');
   if(entry.isDirectory())scan(file);
   else{inside(root,fs.realpathSync(file));const relative=path.relative(path.join(publicRoot,'data'),file).replaceAll('\\','/'),original=expected.get(relative),bytes=fs.readFileSync(file);
    if(!original||bytes.length!==original.bytes||hash(bytes)!==original.sha256)throw Error('Unarchived or changed public file: '+relative);
    files.push({file,relative,bytes:original.bytes,sha256:original.sha256});}
  }
 }
 for(const name of ['timings','timing-sources'])scan(path.join(publicRoot,'data',name));
 const retained=manifest=>Object.fromEntries(Object.entries(manifest).filter(([name])=>!/^data\/(timings|timing-sources)\//.test(name)));
 const before=retained(fileManifest(publicRoot));
 if(apply){
  // Every source and archive file is verified before the first unlink. Never recursively remove a computed directory.
  for(const entry of files){inside(root,fs.realpathSync(entry.file));fs.unlinkSync(entry.file);}
  for(const directory of directories.sort((a,b)=>b.length-a.length)){inside(root,fs.realpathSync(directory));fs.rmdirSync(directory);}
  verifyLegacyArchive(root,options);assertIdentity(before,retained(fileManifest(publicRoot)));
 }
 return {applied:apply,archive:archive.directory,verifiedArchiveFiles:archive.files.length,removedFiles:apply?files.length:0,candidateFiles:files.length,bytes:files.reduce((sum,entry)=>sum+entry.bytes,0),retainedFiles:Object.keys(before).length,files:files.map(({relative,bytes,sha256})=>({path:relative,bytes,sha256}))};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(process.argv.slice(2).some(arg=>arg!=='--apply'))throw Error('Usage: node scripts/relocate-legacy-data.mjs [--apply]');
 const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),result=relocateLegacyData(root,{apply:process.argv.includes('--apply')});
 const reports=path.resolve(root,'../workspace/quran-reader-artifacts/reports');fs.mkdirSync(reports,{recursive:true});
 fs.writeFileSync(path.join(reports,result.applied?'r15-relocation.json':'r15-relocation-dry-run.json'),JSON.stringify(result,null,2));
 console.log(JSON.stringify({applied:result.applied,archiveFiles:result.verifiedArchiveFiles,candidates:result.candidateFiles,removed:result.removedFiles,bytes:result.bytes,retainedFiles:result.retainedFiles}));
}
