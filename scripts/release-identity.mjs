import {createHash} from 'node:crypto';
import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve,relative,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

export function fileManifest(root){
 const result={};
 function visit(directory){
  for(const entry of readdirSync(directory,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
   const absolute=resolve(directory,entry.name);
   if(entry.isSymbolicLink())throw Error(`Release identity requires regular files: ${absolute}`);
   if(entry.isDirectory())visit(absolute);
   else if(entry.isFile()){const content=readFileSync(absolute);result[relative(root,absolute).replaceAll('\\','/')]={bytes:content.length,sha256:createHash('sha256').update(content).digest('hex')};}
  }
 }
 visit(root);return result;
}
export function sourceManifest(root){
 const result={};
 for(const folder of ['src','e2e','scripts','public','docs'])for(const [name,hash] of Object.entries(fileManifest(resolve(root,folder))))result[folder+'/'+name]=hash;
 for(const entry of readdirSync(root,{withFileTypes:true}))if(entry.isFile()&&/\.(json|ts|html)$/.test(entry.name)){
  const content=readFileSync(resolve(root,entry.name));result[entry.name]={bytes:content.length,sha256:createHash('sha256').update(content).digest('hex')};
 }
 return result;
}
export function assertIdentity(expected,actual){
 const changed=[...new Set([...Object.keys(expected),...Object.keys(actual)])].filter(name=>JSON.stringify(expected[name])!==JSON.stringify(actual[name]));
 if(changed.length)throw Error(`Release files changed during verification: ${changed.join(', ')}`);
}
export function writeReceipt(root,output,source,built){
 const receipt={createdAt:new Date().toISOString(),version:JSON.parse(readFileSync(resolve(root,'package.json'))).version,node:process.version,browserTarget:process.env.READER_TEST_BASE_URL??'local production preview',localBuildExpected:!process.env.READER_TEST_BASE_URL,source,built};
 writeFileSync(output,JSON.stringify(receipt,null,2));return receipt;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
 const [mode,sourceFile,builtFile,receiptFile]=process.argv.slice(2);
 if(mode==='source')writeFileSync(sourceFile,JSON.stringify(sourceManifest(root)));
 else if(mode==='build')writeFileSync(sourceFile,JSON.stringify(fileManifest(resolve(root,'dist'))));
 else if(mode==='verify'){
  const source=JSON.parse(readFileSync(sourceFile)),built=JSON.parse(readFileSync(builtFile));
  assertIdentity(source,sourceManifest(root));assertIdentity(built,fileManifest(resolve(root,'dist')));
  writeReceipt(root,receiptFile,source,built);console.log(`Release source/build identity verified: ${receiptFile}`);
 }else throw Error('Usage: release-identity.mjs source|build output.json OR verify source.json build.json receipt.json');
}
