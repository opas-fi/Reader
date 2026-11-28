import {verseCounts} from './pageNavigation';

type Row=Record<string,unknown>;
const object=(v:unknown):v is Row=>!!v&&typeof v==='object'&&!Array.isArray(v);
const text=(v:unknown):v is string=>typeof v==='string'&&!!v.trim();
const integer=(v:unknown):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>0;
const hash=(v:unknown)=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const chapter=(v:number)=>integer(v)&&v<=114;
const numberInChapter=(n:unknown,c:number):n is number=>integer(n)&&n<=verseCounts[c-1];
const unique=(values:unknown[])=>new Set(values).size===values.length;
const providers:Record<number,string>={7:'Alafasy',3:'Sudais'};

/** Exact configured reciter and six-digit verse filename, never a host-only check. */
export function ayahProviderUrl(reciter:number,key:string):string|null{
 const match=/^([1-9]\d*):([1-9]\d*)$/.exec(key);
 if(!match||!providers[reciter]||!chapter(Number(match[1]))||!numberInChapter(Number(match[2]),Number(match[1])))return null;
 return `https://verses.quran.com/${providers[reciter]}/mp3/${match[1].padStart(3,'0')}${match[2].padStart(3,'0')}.mp3`;
}

function validCatalog(data:unknown){
 return Array.isArray(data)&&data.length===114&&unique(data.map(row=>row?.id))&&data.every(row=>
  object(row)&&chapter(row.id as number)&&['nameSimple','nameArabic','nameComplex','translatedName'].every(key=>text(row[key]))&&
  row.versesCount===verseCounts[(row.id as number)-1]&&['makkah','madinah'].includes(row.revelationPlace as string)&&
  Array.isArray(row.pages)&&row.pages.length===2&&row.pages.every(integer)&&row.pages[0]<=row.pages[1]&&row.pages[1]<=604);
}
function validVerses(data:unknown,c:number){
 return Array.isArray(data)&&data.length===verseCounts[c-1]&&unique(data.map(row=>row?.number))&&unique(data.map(row=>row?.id))&&data.every(row=>
  object(row)&&numberInChapter(row.number,c)&&integer(row.id)&&row.key===`${c}:${row.number}`&&text(row.arabic)&&(row.translation===undefined||text(row.translation)));
}
function validTranslations(data:unknown,c:number){
 return Array.isArray(data)&&data.length>0&&unique(data.map(row=>row?.number))&&data.every(row=>object(row)&&numberInChapter(row.number,c)&&text(row.text));
}
function validWords(data:unknown,c:number){
 return object(data)&&Object.entries(data).every(([key,words])=>{
  const match=new RegExp(`^${c}:([1-9]\\d*)$`).exec(key);
  return !!match&&numberInChapter(Number(match[1]),c)&&Array.isArray(words)&&words.length>0&&unique(words.map(word=>word?.pos))&&words.every(word=>
   object(word)&&integer(word.pos)&&text(word.ar)&&(word.simple===undefined||typeof word.simple==='string'));
 });
}
function validReflections(data:unknown,c:number){
 return object(data)&&Object.entries(data).every(([key,value])=>/^[1-9]\d*$/.test(key)&&numberInChapter(Number(key),c)&&typeof value==='string');
}
function validAudio(data:unknown,reciter:number,c:number){
 if(!object(data)||data.schemaVersion!==1||data.reciterId!==reciter||data.chapterId!==c||!hash(data.sourceHash)||!Array.isArray(data.verses)||data.verses.length!==verseCounts[c-1])return false;
 if(!unique(data.verses.map(v=>v?.verseKey)))return false;
 return data.verses.every(verse=>{
  if(!object(verse)||typeof verse.verseKey!=='string'||!verse.verseKey.startsWith(c+':')||!ayahProviderUrl(reciter,verse.verseKey)||verse.audioUrl!==ayahProviderUrl(reciter,verse.verseKey)||!Array.isArray(verse.words)||!verse.words.length||!verse.words.every((w,i)=>object(w)&&w.position===i+1&&text(w.text)))return false;
  const length=verse.words.length;
  return Array.isArray(verse.issues)&&verse.issues.every(value=>typeof value==='string')&&Array.isArray(verse.segments)&&verse.segments.length>0&&verse.segments.every(segment=>
   object(segment)&&typeof segment.from==='number'&&Number.isFinite(segment.from)&&segment.from>=0&&typeof segment.to==='number'&&Number.isFinite(segment.to)&&segment.to>segment.from&&
   Array.isArray(segment.range)&&segment.range.length===2&&Number.isInteger(segment.range[0])&&segment.range[0]>=0&&integer(segment.range[1])&&segment.range[1]>segment.range[0]&&
   Array.isArray(segment.positions)&&unique(segment.positions)&&segment.positions.every(p=>integer(p)&&p<=length));
 });
}
function validManifest(data:unknown){
 return object(data)&&Object.entries(data).every(([key,value])=>{
  const match=/^(\d+)\/([1-9]\d*:[1-9]\d*)$/.exec(key);
  if(!match||!object(value))return false;
  const provider=ayahProviderUrl(Number(match[1]),match[2]);
  return !!provider&&value.providerUrl===provider&&value.url===`/audio/ayah/${match[1]}/${provider.slice(-10)}`&&(value.sha256===undefined||hash(value.sha256));
 });
}
function validInfo(data:unknown,c:number){
 return object(data)&&(data.id===undefined||data.id===c)&&['title','shortText','text','source'].every(key=>data[key]===undefined||typeof data[key]==='string');
}

/** Validate once, before shared caching. Unknown/legacy resources retain their own contracts. */
export function assertReaderResource(url:string,data:unknown):void{
 const path=url.split('?')[0];
 let valid=true;
 const match=/^\/data\/(verses|words|reflections\/[^/]+|translations\/[^/]+|ayah-audio\/([^/]+)|surah-info(?:-fi)?)\/([^/]+)\.json$/.exec(path);
 if(path==='/data/chapters.json')valid=validCatalog(data);
 else if(path==='/data/metadata/reflection-catalog.json')valid=object(data)&&data.schemaVersion===1&&object(data.languages)&&Object.entries(data.languages).every(([language,chapters])=>/^[a-z]{2}(?:-[a-z]+)?$/.test(language)&&Array.isArray(chapters)&&unique(chapters)&&chapters.every(chapter));
 else if(path==='/ayah-audio-manifest.json'){
  if(!validManifest(data))throw Error('Local verse audio identity mismatch');
 }else if(match){
  const type=match[1],c=Number(match[3]);
  if(!chapter(c))valid=false;
  else if(type==='verses')valid=validVerses(data,c);
  else if(type==='words')valid=validWords(data,c);
  else if(type.startsWith('reflections/'))valid=validReflections(data,c);
  else if(type.startsWith('translations/'))valid=validTranslations(data,c);
  else if(type.startsWith('ayah-audio/'))valid=validAudio(data,Number(match[2]),c);
  else valid=validInfo(data,c);
 }
 if(!valid)throw Error('Invalid reader resource: '+path);
}
