import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileManifest} from './release-identity.mjs';
import {rehearseRollback} from './rehearse-rollback.mjs';

test('rehearses a complete receipt-matched artifact without touching its bytes or existing evidence',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'reader-rollback-'));
 try{
  const artifact=path.join(root,'dist'),receipt=path.join(root,'receipt.json'),reports=path.join(root,'reports');
  fs.mkdirSync(path.join(artifact,'assets'),{recursive:true});
  fs.writeFileSync(path.join(artifact,'index.html'),'<html>Accepted</html>');fs.writeFileSync(path.join(artifact,'assets/audio.mp3'),Buffer.from([0,1,255]));
  const before=fileManifest(artifact);fs.writeFileSync(receipt,JSON.stringify({built:before}));
  assert.throws(()=>rehearseRollback(artifact,receipt,path.join(artifact,'reports')),/outside the artifact/);assert.equal(fs.existsSync(path.join(artifact,'reports')),false);
  const first=rehearseRollback(artifact,receipt,reports),second=rehearseRollback(artifact,receipt,reports);
  assert.notEqual(first.run,second.run);assert.equal(first.files,2);assert.equal(first.corruptCandidateRejected,true);
  assert.deepEqual(fileManifest(artifact),before);assert.deepEqual(fileManifest(path.join(first.run,'restored')),before);
  assert.equal(JSON.parse(fs.readFileSync(path.join(first.run,'report.json'))).originalArtifactUnchanged,true);
  assert.deepEqual(fs.readFileSync(path.join(first.run,'artifact-receipt.json')),fs.readFileSync(receipt));
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});

test('rejects missing, changed and extra artifact files before creating evidence',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'reader-rollback-invalid-'));
 try{
  const artifact=path.join(root,'dist'),receipt=path.join(root,'receipt.json'),reports=path.join(root,'reports');fs.mkdirSync(artifact);fs.writeFileSync(path.join(artifact,'index.html'),'Accepted');
  const built=fileManifest(artifact);fs.writeFileSync(receipt,JSON.stringify({built}));
  for(const change of ['changed','missing','extra']){
   fs.writeFileSync(path.join(artifact,'index.html'),'Accepted');
   if(change==='changed')fs.writeFileSync(path.join(artifact,'index.html'),'Changed');
   if(change==='missing')fs.unlinkSync(path.join(artifact,'index.html'));
   if(change==='extra')fs.writeFileSync(path.join(artifact,'extra.json'),'{}');
   assert.throws(()=>rehearseRollback(artifact,receipt,reports),/changed/);assert.equal(fs.existsSync(reports),false);
  }
  for(const value of [{},{built:{}},{built:[]},null]){
   fs.writeFileSync(receipt,JSON.stringify(value));assert.throws(()=>rehearseRollback(artifact,receipt,reports));assert.equal(fs.existsSync(reports),false);
  }
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
