import fs from 'node:fs';
import path from 'node:path';
import {sha256,compactVerse} from './ayah-timing-download.js';
import {verifyLocalAudio} from './ayah-audio.js';

// Provider ranges are zero-based [first spoken token, token after the last).
// A written API word can contain multiple space-separated spoken tokens.
export function prepareVerse(verse){
 let offset=0;
 const words=verse.words.map(w=>{const count=w.text.trim().split(/\s+/u).filter(token=>/\p{Letter}/u.test(token.replace(/[\u06D6-\u06ED\u08D3-\u08FF\u0640]/gu,''))).length;const result={...w,tokenStart:offset,tokenEnd:offset+count};offset+=count;return result;});
 const issues=[];
 const invalid=verse.segments.some(s=>s.length!==4||!s.every(Number.isFinite)||!Number.isInteger(s[0])||!Number.isInteger(s[1])||s[0]<0||s[1]<=s[0]||s[1]>offset||s[2]<0||s[3]<=s[2]);
 if(invalid)issues.push('Token range cannot be safely mapped; word highlighting disabled.');
 if(!verse.segments.length)issues.push('No word timing supplied; audio remains playable.');
 const segments=verse.segments.map(([first,after,from,to])=>({range:[first,after],from,to,positions:invalid?[]:words.filter(w=>w.tokenStart<after&&w.tokenEnd>first).map(w=>w.position)}));
 if(!invalid&&words.some(w=>!segments.some(s=>s.positions.includes(w.position))))issues.push('Some written words have no timed segment.');
 for(let i=1;i<segments.length;i++)if(segments[i].from<segments[i-1].to){issues.push('Provider timing intervals overlap or go backwards.');break;}
 return {...verse,words,displaySegments:segments,mappingIssues:issues};
}
export function positionAt(verse,ms){return verse.displaySegments.find(s=>ms>=s.from&&ms<s.to)?.positions??[];}
export function loadReview(directory,chapters,{publicRoot}={}){
 const records=[],available=[];
 for(const chapter of chapters)for(const reciter of [7,3]){
  const file=path.join(directory,'compact',String(reciter),chapter.id+'.json');if(!fs.existsSync(file))continue;
  const bytes=fs.readFileSync(file),data=JSON.parse(bytes.toString('utf8')),sourceHash=sha256(bytes);
  if(data.schemaVersion!==1||data.kind!=='ayah-mp3-relative-timings'||data.chapterId!==chapter.id||data.reciterId!==reciter||data.verseCount!==chapter.versesCount||data.verses?.length!==chapter.versesCount)throw Error('Unexpected chapter metadata: '+file);
  const rawVerses=[];
  for(const source of data.sources){
   const raw=fs.readFileSync(path.join(directory,'raw',String(reciter),String(chapter.id),`page-${source.page}.json`),'utf8');
   if(sha256(raw)!==source.sha256)throw Error('Raw source hash mismatch: '+file);
   rawVerses.push(...JSON.parse(raw).verses.map(compactVerse));
  }
  if(JSON.stringify(rawVerses)!==JSON.stringify(data.verses))throw Error('Compact data differs from verified raw source: '+file);
  data.verses.forEach((verse,i)=>{
   if(verse.verseKey!==`${chapter.id}:${i+1}`)throw Error('Invalid verse ordering: '+file);
   const url=new URL(verse.audioUrl);if(url.protocol!=='https:'||url.hostname!=='verses.quran.com'||!url.pathname.endsWith('.mp3'))throw Error('Invalid verse MP3: '+file);
   let localAudio=null,localAudioIssue=null;
   if(publicRoot)try{const local=verifyLocalAudio(path.join(publicRoot,'audio/ayah'),{...verse,reciter});if(local)localAudio={...local,publicUrl:'/audio/ayah/'+local.relative};}catch(error){localAudioIssue=error.message;}
   records.push({...prepareVerse(verse),reciter,chapter:chapter.id,chapterName:chapter.nameSimple,sourceHash,sources:data.sources,localAudio,localAudioIssue});
  });
  available.push({reciter,chapter:chapter.id,verses:data.verses.length});
 }
 if(!records.length)throw Error('No downloaded compact chapter files found in '+directory);
 return {generatedAt:new Date().toISOString(),available,records};
}
