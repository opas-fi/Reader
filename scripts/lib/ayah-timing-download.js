import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';

export const API='https://api.qurancdn.com/api/v4/verses/by_chapter/';
export const sha256=text=>createHash('sha256').update(text).digest('hex');
export function parseArgs(args){
 const options={from:1,to:114,reciters:[7,3],delayMs:2000,output:'../ayah-timing-data',refresh:false,dryRun:false};
 for(let i=0;i<args.length;i++){
  const flag=args[i];
  if(flag==='--help')return {...options,help:true};
  if(flag==='--refresh'){options.refresh=true;continue;}
  if(flag==='--dry-run'){options.dryRun=true;continue;}
  const names={'--from':'from','--to':'to','--reciters':'reciters','--delay-ms':'delayMs','--output':'output'};
  if(!names[flag]||!args[i+1]||args[i+1].startsWith('--'))throw Error('Invalid or missing argument: '+flag);
  const value=args[++i];options[names[flag]]=flag==='--reciters'?value.split(',').map(Number):flag==='--output'?value:Number(value);
 }
 if(!Number.isInteger(options.from)||!Number.isInteger(options.to)||options.from<1||options.to>114||options.from>options.to)throw Error('Chapter range must be 1–114');
 if(!options.reciters.length||options.reciters.some(id=>![7,3].includes(id))||new Set(options.reciters).size!==options.reciters.length)throw Error('Reciters must be 7,3 (or either ID)');
 if(!Number.isInteger(options.delayMs)||options.delayMs<1000)throw Error('Use a delay of at least 1000 ms');
 return options;
}
export function compactVerse(verse){
 const issues=[],words=(verse.words??[]).filter(w=>w.char_type_name==='word').map(w=>({position:w.position,text:w.text_uthmani}));
 const raw=verse.audio?.segments,segments=[];
 let previousEnd=-1;
 if(!Array.isArray(raw)||!raw.length)issues.push('missing-word-timings');
 else for(const s of raw){
  if(!Array.isArray(s)||s.length!==4||s.some(n=>!(typeof n==='number'||typeof n==='string')||String(n).trim()==='')){issues.push('invalid-segment-shape');continue;}
  const [index,position,start,end]=s.map(Number);
  if(![index,position,start,end].every(Number.isFinite)||!Number.isInteger(index)||index<0||!Number.isInteger(position)||position<1||start<0||end<=start){issues.push('invalid-segment-values');continue;}
  if(start<previousEnd)issues.push('overlapping-or-repeated-timings');previousEnd=end;
  segments.push([index,position,start,end]);
 }
 if(!words.length||words.some(w=>!Number.isInteger(w.position)||typeof w.text!=='string'))issues.push('missing-word-text');
 let audioUrl=null;
 try{const u=new URL(verse.audio?.url??'','https://verses.quran.com/');if(u.protocol!=='https:'||u.hostname!=='verses.quran.com'||!u.pathname.endsWith('.mp3'))throw Error();audioUrl=u.href;}catch{issues.push('missing-or-unexpected-mp3-url');}
 const positions=new Set(words.map(w=>w.position));
 // Keep provider spoken positions unchanged. Rendering aliases are a separate decision.
 if(segments.some(s=>!positions.has(s[1])))issues.push('spoken-written-position-mapping-needed');
 if(words.some(w=>!segments.some(s=>s[1]===w.position)))issues.push('incomplete-written-word-coverage');
 return {verseKey:verse.verse_key,audioUrl,segments,words,issues:[...new Set(issues)]};
}
function atomicJson(file,data){fs.mkdirSync(path.dirname(file),{recursive:true});const temporary=file+'.tmp';fs.writeFileSync(temporary,JSON.stringify(data,null,2)+'\n');fs.renameSync(temporary,file);}
export async function download(options,{root,chapters,fetcher=fetch,sleep=ms=>new Promise(r=>setTimeout(r,ms)),log=console.log,now=()=>new Date().toISOString()}={}){
 const output=path.resolve(root,options.output),results=[];
 if(options.dryRun)return {output,chapters:options.to-options.from+1,reciters:options.reciters,delayMs:options.delayMs,downloads:'JSON metadata only; no MP3/FLAC files'};
 // One request at a time, including retries. Delay before every request for predictable pacing.
 async function request(url){
  let wait=options.delayMs;
  for(let attempt=0;attempt<5;attempt++){
   await sleep(wait);
   try{
    const response=await fetcher(url,{signal:AbortSignal.timeout(45000),headers:{Accept:'application/json'}});
    if(!response.ok){
     if(response.status!==429&&response.status<500)throw Object.assign(Error(`HTTP ${response.status}: ${url}`),{fatal:true});
     const retry=response.headers.get('retry-after');const seconds=Number(retry),date=Date.parse(retry??'');
     const retryMs=retry?(Number.isFinite(seconds)?seconds*1000:Number.isFinite(date)?Math.max(0,date-Date.now()):0):0;
     const error=Object.assign(Error(`HTTP ${response.status}`),{retryMs});throw error;
    }
    return await response.text();
   }catch(error){
    if(error.fatal||attempt===4)throw error;
    wait=Math.max(options.delayMs*2**(attempt+1),error.retryMs??0);log(`Retry ${attempt+1}/4 after ${wait} ms: ${error.message}`);
   }
  }
 }
 // Chapter-major order makes the first five surahs ready for BOTH reciters early.
 for(let chapter=options.from;chapter<=options.to;chapter++){
  const expected=chapters.find(c=>c.id===chapter)?.versesCount;if(!expected)throw Error('Missing chapter count: '+chapter);
  for(const reciter of options.reciters){
   const verses=[],sources=[];let page=1,totalPages=null;
   do{
    const endpoint=`${API}${chapter}?audio=${reciter}&words=true&word_fields=text_uthmani&per_page=50&page=${page}`;
    const rawFile=path.join(output,'raw',String(reciter),String(chapter),`page-${page}.json`),receiptFile=rawFile+'.receipt.json';
    let text;
    if(!options.refresh&&fs.existsSync(rawFile)&&fs.existsSync(receiptFile)){
     text=fs.readFileSync(rawFile,'utf8');const receipt=JSON.parse(fs.readFileSync(receiptFile,'utf8'));
     if(receipt.endpoint!==endpoint||receipt.sha256!==sha256(text))throw Error('Cached response verification failed: '+rawFile);
    }else{
     text=await request(endpoint);JSON.parse(text);fs.mkdirSync(path.dirname(rawFile),{recursive:true});fs.writeFileSync(rawFile+'.tmp',text);fs.renameSync(rawFile+'.tmp',rawFile);
     atomicJson(receiptFile,{endpoint,fetchedAt:now(),sha256:sha256(text)});
    }
    const data=JSON.parse(text),p=data.pagination;
    if(!Array.isArray(data.verses)||!p||p.current_page!==page||!Number.isInteger(p.total_pages)||p.total_pages<1||p.total_pages>Math.ceil(expected/50)||p.total_records!==expected||(totalPages!==null&&totalPages!==p.total_pages))throw Error('Unexpected pagination: '+endpoint);
    totalPages=p.total_pages;
    const next=page<totalPages?page+1:null;if(p.next_page!==next)throw Error('Unexpected next page: '+endpoint);
    verses.push(...data.verses.map(compactVerse));sources.push({page,sha256:sha256(text),endpoint});
    log(`Reciter ${reciter} / Surah ${chapter} / page ${page}/${totalPages}`);page++;
   }while(page<=totalPages);
   if(verses.length!==expected||verses.some((v,i)=>v.verseKey!==`${chapter}:${i+1}`))throw Error(`Incomplete or unordered chapter ${reciter}/${chapter}`);
   const issues=verses.filter(v=>v.issues.length).map(v=>({verseKey:v.verseKey,issues:v.issues}));
   const document={schemaVersion:1,kind:'ayah-mp3-relative-timings',reciterId:reciter,chapterId:chapter,timeUnit:'milliseconds',segmentFields:['providerPosition0','providerPosition1','startMs','endMs'],sources,verseCount:verses.length,issues,verses};
   atomicJson(path.join(output,'compact',String(reciter),chapter+'.json'),document);
   results.push({chapter,reciter,verseCount:verses.length,issues:issues.length});
   atomicJson(path.join(output,'progress.json'),{updatedAt:now(),note:'This run only. Compact chapter files are atomically published after all pages validate. Structural completion is not audible acceptance.',completed:results});
   log(`READY ${reciter}/${chapter}: ${verses.length} verses, ${issues.length} verses flagged for review`);
  }
  if(chapter===5&&options.from<=5)log('FIRST FIVE SURAHS READY FOR BOTH SELECTED RECITERS — review work can start while download continues.');
 }
 return {output,completed:results};
}
