import {mkdirSync,writeFileSync} from 'node:fs';
import {dirname} from 'node:path';
type ExportResult={status:'disabled'|'written'}|{status:'unavailable';code:string};
/** Test-only diagnostic export. Required release evidence must never use this helper. */
export function writeOptionalCacheReport(report:unknown,target:string|undefined,writer:(file:string,contents:string)=>void=(file,contents)=>{mkdirSync(dirname(file),{recursive:true});writeFileSync(file,contents);}):ExportResult {
 if(!target)return {status:'disabled'};
 const contents=JSON.stringify(report,null,2);
 if(contents===undefined)throw TypeError('Cache diagnostic must be JSON-serializable');
 try{writer(target,contents);return {status:'written'};}
 catch(error){
  const code=typeof error==='object'&&error!==null&&'code' in error?error.code:undefined;
  if(typeof code==='string'&&['EACCES','EPERM','EROFS'].includes(code))return {status:'unavailable',code};
  throw error;
 }
}
