import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {sha256} from './ayah-timing-download.js';
export function audioRelativePath(reciter,verseKey){
 const match=/^(\d{1,3}):(\d{1,3})$/.exec(verseKey);
 if(!Number.isInteger(reciter)||reciter<1||!match||Number(match[1])<1||Number(match[1])>114||Number(match[2])<1||Number(match[2])>286)throw Error('Invalid verse audio identity');
 return `${reciter}/${match[1].padStart(3,'0')}${match[2].padStart(3,'0')}.mp3`;
}
export function isMp3(bytes){return bytes.length>3&&(bytes.subarray(0,3).toString()==='ID3'||(bytes[0]===255&&(bytes[1]&224)===224));}
export function verifyLocalAudio(directory,record){
 const relative=audioRelativePath(record.reciter,record.verseKey),file=path.join(directory,relative),sidecar=file+'.source.json';
 if(!fs.existsSync(file))return null;
 if(!fs.existsSync(sidecar))throw Error('Local MP3 lacks source receipt: '+file);
 const info=JSON.parse(fs.readFileSync(sidecar,'utf8')),bytes=fs.readFileSync(file);
 if(info.format!=='verse-mp3'||info.reciter!==record.reciter||info.verseKey!==record.verseKey||info.url!==record.audioUrl||info.sha256!==sha256(bytes)||!isMp3(bytes))throw Error('Local verse MP3 identity/hash mismatch: '+file);
 return {fileUrl:pathToFileURL(file).href,sha256:info.sha256,relative};
}
export function parseAudioArgs(args){
 const o={reciters:[7,3],from:1,to:114,delayMs:2000,data:'../ayah-timing-data',out:'public/audio/ayah',force:false,dryRun:false,includeBasmala:false,verses:[]};
 for(let i=0;i<args.length;i++){
  const flag=args[i],booleans={'--force':'force','--dry-run':'dryRun','--include-basmala':'includeBasmala'};
  if(flag==='--help')return {...o,help:true};if(booleans[flag]){o[booleans[flag]]=true;continue;}
  const names={'--reciters':'reciters','--from':'from','--to':'to','--delay-ms':'delayMs','--data':'data','--out':'out','--verses':'verses'};
  if(!names[flag]||!args[i+1]||args[i+1].startsWith('--'))throw Error('Invalid argument: '+flag);
  const value=args[++i];o[names[flag]]=flag==='--reciters'?value.split(',').map(Number):flag==='--verses'?value.split(','):['--from','--to','--delay-ms'].includes(flag)?Number(value):value;
 }
 if(!Number.isInteger(o.from)||!Number.isInteger(o.to)||o.from<1||o.to>114||o.from>o.to)throw Error('Invalid Surah range');
 if(!o.reciters.length||o.reciters.some(r=>![7,3].includes(r))||new Set(o.reciters).size!==o.reciters.length)throw Error('Supported reciters: 7,3');
 if(!Number.isInteger(o.delayMs)||o.delayMs<1000)throw Error('Delay must be at least 1000 ms');
 o.verses.forEach(v=>audioRelativePath(7,v));return o;
}
export async function downloadVerseAudio(records,options,{fetcher=fetch,sleep=ms=>new Promise(r=>setTimeout(r,ms)),log=console.log}={}){
 const selected=records.filter(r=>options.reciters.includes(r.reciter)&&((r.chapter>=options.from&&r.chapter<=options.to&&(!options.verses.length||options.verses.includes(r.verseKey)))||(options.includeBasmala&&r.verseKey==='1:1')));
 if(!selected.length)throw Error('No matching downloaded verse metadata');
 for(const id of options.reciters){if(!selected.some(r=>r.reciter===id))throw Error('Missing metadata for requested reciter '+id);if(!options.verses.length)for(let chapter=options.from;chapter<=options.to;chapter++)if(!records.some(r=>r.reciter===id&&r.chapter===chapter))throw Error('Missing chapter metadata '+id+'/'+chapter);for(const key of options.verses)if(!selected.some(r=>r.reciter===id&&r.verseKey===key))throw Error('Missing selected verse '+id+'/'+key);}
 const result={selected:selected.length,downloaded:0,reused:0,dryRun:options.dryRun};
 for(const record of selected){
  const relative=audioRelativePath(record.reciter,record.verseKey),file=path.join(options.out,relative);
  if(options.dryRun){log(record.audioUrl+' -> '+file);continue;}
  if(!options.force){const existing=verifyLocalAudio(options.out,record);if(existing){result.reused++;log('Verified/reused '+relative);continue;}}
  const url=new URL(record.audioUrl);if(url.protocol!=='https:'||url.hostname!=='verses.quran.com'||!url.pathname.endsWith('.mp3'))throw Error('Unexpected verse MP3 URL');
  let bytes,wait=options.delayMs;
  for(let attempt=0;attempt<5;attempt++){
   await sleep(wait);
   try{
    const response=await fetcher(url.href,{signal:AbortSignal.timeout(90000)});
    if(!response.ok){
     if(response.status!==429&&response.status<500)throw Object.assign(Error('HTTP '+response.status),{fatal:true});
     const retry=response.headers.get('retry-after'),seconds=Number(retry),date=Date.parse(retry??'');
     throw Object.assign(Error('HTTP '+response.status),{retryMs:retry?(Number.isFinite(seconds)?seconds*1000:Number.isFinite(date)?Math.max(0,date-Date.now()):0):0});
    }
    bytes=Buffer.from(await response.arrayBuffer());if(!isMp3(bytes))throw Object.assign(Error('Response is not an MP3'),{fatal:true});break;
   }catch(error){if(error.fatal||attempt===4)throw Error(`${relative}: ${error.message}`);wait=Math.max(options.delayMs*2**(attempt+1),error.retryMs??0);log(`Retry after ${wait} ms: ${relative}`);}
  }
  fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file+'.part',bytes);fs.renameSync(file+'.part',file);
  const info={format:'verse-mp3',reciter:record.reciter,verseKey:record.verseKey,url:record.audioUrl,sha256:sha256(bytes),bytes:bytes.length,downloadedAt:new Date().toISOString()};
  fs.writeFileSync(file+'.source.json.tmp',JSON.stringify(info,null,2)+'\n');fs.renameSync(file+'.source.json.tmp',file+'.source.json');
  verifyLocalAudio(options.out,record);result.downloaded++;log('Downloaded '+relative+' ('+bytes.length+' bytes)');
 }
 return result;
}
