import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=fileURLToPath(new URL('../',import.meta.url));
try{
 let source=path.resolve(root,'../planning/prompts/Holy-V1-FI-johdanto.json'),check=false;
 const args=process.argv.slice(2);
 for(let i=0;i<args.length;i++){
  if(args[i]==='--check'){check=true;continue;}
  if(args[i]==='--source'&&args[i+1]){source=path.resolve(args[++i]);continue;}
  throw Error('Use [--source FINNISH_INTRODUCTION_JSON] [--check]');
 }
 const bytes=fs.readFileSync(source),rows=JSON.parse(bytes.toString('utf8')),names={};
 if(!Array.isArray(rows)||rows.length!==114)throw Error('Expected 114 Finnish introduction records');
 for(const row of rows){
  if(!Number.isInteger(row.sura)||row.sura<1||row.sura>114||names[row.sura])throw Error('Invalid/duplicate Surah number');
  const match=typeof row.title==='string'&&/^Koraani - (.+?)\s+\([^()]+\)\s*$/u.exec(row.title);
  if(!match||!match[1].trim())throw Error('Unexpected title format for Surah '+row.sura);
  names[row.sura]=match[1].trim();
 }
 const output=path.join(root,'src/data/metadata/chapter-names-fi.json');
 const text=JSON.stringify({schemaVersion:1,language:'fi',source:{file:path.basename(source),sha256:createHash('sha256').update(bytes).digest('hex')},names},null,2)+'\n';
 if(check){if(fs.readFileSync(output,'utf8')!==text)throw Error('Finnish names differ from the introduction source');}
 else fs.writeFileSync(output,text);
 console.log((check?'Verified':'Imported')+' all 114 Finnish Surah names; source spelling preserved.');
}catch(error){console.error(error.message);process.exitCode=1;}
