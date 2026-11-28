import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {fileManifest,assertIdentity} from './release-identity.mjs';

/** Copies only into a new evidence directory. Never changes the supplied artifact. */
export function rehearseRollback(artifact, receiptFile, outputRoot) {
 const receipt=JSON.parse(fs.readFileSync(receiptFile,'utf8').replace(/^\uFEFF/,''));
 if(!receipt?.built || !Object.hasOwn(receipt.built,'index.html'))throw Error('Receipt must identify a complete built artifact');
 const expected=receipt.built;
 assertIdentity(expected,fileManifest(artifact));
 // Account for redirected ancestors before creating a copy destination.
 let ancestor=path.resolve(outputRoot);
 while(!fs.existsSync(ancestor))ancestor=path.dirname(ancestor);
 const physicalOutput=path.resolve(fs.realpathSync(ancestor),path.relative(ancestor,path.resolve(outputRoot)));
 const relative=path.relative(fs.realpathSync(artifact),physicalOutput);
 if(!relative||(!relative.startsWith('..'+path.sep)&&relative!=='..'&&!path.isAbsolute(relative)))throw Error('Evidence destination must be outside the artifact');
 fs.mkdirSync(outputRoot,{recursive:true});
 const run=fs.mkdtempSync(path.join(outputRoot,'rollback-'));
 const previous=path.join(run,'previous'),candidate=path.join(run,'candidate'),restored=path.join(run,'restored');
 fs.cpSync(artifact,previous,{recursive:true,errorOnExist:true,force:false});
 assertIdentity(expected,fileManifest(previous));
 fs.cpSync(previous,candidate,{recursive:true,errorOnExist:true,force:false});
 fs.writeFileSync(path.join(candidate,'index.html'),'Deliberately damaged rehearsal copy');
 let rejected=false;
 try{assertIdentity(expected,fileManifest(candidate));}catch{rejected=true;}
 if(!rejected)throw Error('Corrupt candidate was not rejected');
 fs.cpSync(previous,restored,{recursive:true,errorOnExist:true,force:false});
 assertIdentity(expected,fileManifest(restored));
 assertIdentity(expected,fileManifest(artifact));
 fs.copyFileSync(receiptFile,path.join(run,'artifact-receipt.json'),fs.constants.COPYFILE_EXCL);
 const result={createdAt:new Date().toISOString(),scope:'Local file restore only; no hosted release switch or cache acceptance',artifact:path.resolve(artifact),receipt:path.resolve(receiptFile),run,files:Object.keys(expected).length,corruptCandidateRejected:rejected,restoredAllFilesMatch:true,originalArtifactUnchanged:true};
 fs.writeFileSync(path.join(run,'report.json'),JSON.stringify(result,null,2),{flag:'wx'});
 return result;
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=path.resolve(import.meta.dirname,'..');
 const {values}=parseArgs({options:{receipt:{type:'string'},artifact:{type:'string',default:path.join(root,'dist')},help:{type:'boolean'}}});
 if(values.help)console.log('node scripts/rehearse-rollback.mjs --receipt path/to/verified-release.json [--artifact dist]. Verifies the exact accepted build, rejects a damaged copy and restores into a new evidence directory. Never modifies dist or a deployment.');
 else{
  if(!values.receipt)throw Error('Supply the receipt matching this artifact with --receipt');
  const result=rehearseRollback(values.artifact,values.receipt,path.resolve(root,'../workspace/quran-reader-artifacts/reports/local-rollback'));
  console.log(JSON.stringify(result,null,2));
 }
}
