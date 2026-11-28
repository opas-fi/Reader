import {expect,it} from 'vitest';
import {readdirSync,readFileSync} from 'node:fs';
import {assertReaderResource,ayahProviderUrl} from '../utils/resourceContracts';
import {buildAyahAudioManifest} from '../../ayah-audio-manifest';
const read=(url:string)=>JSON.parse(readFileSync('public'+url,'utf8'));
const catalog='/data/chapters.json',verses='/data/verses/1.json',words='/data/words/1.json',reflection='/data/reflections/fi/1.json',translation='/data/translations/fi/1.json',audio='/data/ayah-audio/7/1.json';
it('accepts every published reader asset and verified local receipt without rewriting source data',()=>{
 let checked=0;
 const visit=(directory:string)=>{for(const entry of readdirSync('public'+directory,{withFileTypes:true})){const url=directory+'/'+entry.name;if(entry.isDirectory())visit(url);else if(entry.name.endsWith('.json')){const data=read(url),before=JSON.stringify(data);assertReaderResource(url,data);expect(JSON.stringify(data)).toBe(before);checked++;}}};
 for(const dir of ['/data/verses','/data/words','/data/reflections','/data/translations','/data/ayah-audio','/data/surah-info','/data/surah-info-fi'])visit(dir);
 assertReaderResource(catalog,read(catalog));assertReaderResource('/ayah-audio-manifest.json',buildAyahAudioManifest(process.cwd()));expect(checked).toBeGreaterThan(1000);
});

type Mutation={name:string;url:string;path:(string|number)[];value?:unknown;remove?:boolean};
const cases:Mutation[]=[];
function bad(url:string,path:(string|number)[],values:unknown[]){for(const value of values)cases.push({name:url+' '+path.join('.')+' = '+JSON.stringify(value),url,path,value});}
bad(catalog,[],[null,{},[],[null]]);bad(catalog,[0],[null]);bad(catalog,[0,'id'],[0,115,'1',2]);bad(catalog,[0,'nameArabic'],[null,'']);bad(catalog,[0,'versesCount'],[8]);bad(catalog,[0,'revelationPlace'],['elsewhere']);bad(catalog,[0,'pages'],[{},[1],[0,1],[2,1],[1,605]]);
bad(verses,[],[null,{},[]]);bad(verses,[0],[null]);bad(verses,[0,'number'],[0,8,'1',2]);bad(verses,[0,'id'],[0,2]);bad(verses,[0,'key'],['2:1']);bad(verses,[0,'arabic'],[null,'']);bad(verses,[0,'translation'],[{},' ']);
bad(words,[],[null,[]]);bad(words,['2:1'],[[]]);bad(words,['1:8'],[[]]);bad(words,['1:1'],[{},[],[null]]);bad(words,['1:1',0,'pos'],[2]);bad(words,['1:1',0,'ar'],['']);bad(words,['1:1',0,'simple'],[8]);
bad(reflection,[],[null,[]]);bad(reflection,['0'],['text']);bad(reflection,['8'],['text']);bad(reflection,['1'],[{},null,9]);
bad(translation,[],[null,{},[]]);bad(translation,[0],[null]);bad(translation,[0,'number'],[0,8,2,'1']);bad(translation,[0,'text'],['',9]);
bad(audio,[],[null,[]]);for(const [key,value]of Object.entries({schemaVersion:2,reciterId:3,chapterId:2,sourceHash:'bad',verses:[]}))bad(audio,[key],[value]);bad(audio,['verses'],[{}]);bad(audio,['verses',0],[null]);bad(audio,['verses',0,'verseKey'],['2:1','1:0','1:2',9]);bad(audio,['verses',0,'audioUrl'],['https://verses.quran.com/Alafasy/mp3/001002.mp3','https://verses.quran.com/Sudais/mp3/001001.mp3']);bad(audio,['verses',0,'words'],[[],{},[null]]);bad(audio,['verses',0,'words',0,'position'],[2]);bad(audio,['verses',0,'words',0,'text'],['']);bad(audio,['verses',0,'issues'],[{},[9]]);bad(audio,['verses',0,'segments'],[{},[],[null]]);
for(const [key,values]of Object.entries({from:['0',NaN,Infinity,-1],to:['1',NaN,Infinity,0],range:[{},[],[0],[0.5,1],[-1,1],[0,0],[2,1]],positions:[{},[1,1],[0],[5]]}))bad(audio,['verses',0,'segments',0,key],values);
const info='/data/surah-info/1.json';bad(info,[],[null,[]]);bad(info,['id'],[2]);bad(info,['title'],[{}]);
it.each(cases)('rejects $name',({url,path,value})=>{
 let data=read(url);if(!path.length)data=value;else{let target=data;for(const key of path.slice(0,-1))target=target[key]??(target[key]={});target[path.at(-1)!]=value;}
 expect(()=>assertReaderResource(url,data)).toThrow('Invalid');
});
it.each(['', '01:1','1:0','115:1','1:8','1:1?x'])('refuses an invalid verse key %s',key=>expect(ayahProviderUrl(7,key)).toBeNull());
it('refuses unconfigured reciters and invalid resource chapters',()=>{expect(ayahProviderUrl(999,'1:1')).toBeNull();for(const path of ['/data/words/115.json','/data/verses/NaN.json','/data/verses/-1.json','/data/ayah-audio/not-a-reciter/1.json'])expect(()=>assertReaderResource(path,{})).toThrow('Invalid');});
it('keeps optional missing/blank reflections and absent optional word spelling usable',()=>{
 assertReaderResource('/data/reflections/fi/1.json',{});assertReaderResource('/data/reflections/fi/1.json',{'1':'  '});
 assertReaderResource('/data/words/1.json',{'1:1':[{pos:1,ar:'بسم'}]});
 assertReaderResource('/data/surah-info/1.json',{});assertReaderResource('/legacy.json',null);
 const data=read(audio);data.verses[0].segments[0].positions=[];assertReaderResource(audio+'?v=unused',data);
});
it.each([null,[],{'bad':{}},{'7/1:1':null},{'999/1:1':{}},...['url','providerUrl','sha256'].map(key=>({'7/1:1':{url:'/audio/ayah/7/001001.mp3',providerUrl:'https://verses.quran.com/Alafasy/mp3/001001.mp3',[key]:'bad'}}))])('rejects malformed or mismatched local manifests %j',data=>expect(()=>assertReaderResource('/ayah-audio-manifest.json',data)).toThrow('identity mismatch'));
it.each([null,[],{}, {schemaVersion:2,languages:{}},{schemaVersion:1,languages:[]},{schemaVersion:1,languages:{BAD:[1]}},{schemaVersion:1,languages:{fi:'bad'}},{schemaVersion:1,languages:{fi:[1,1]}},{schemaVersion:1,languages:{fi:[0]}},{schemaVersion:1,languages:{fi:[115]}}])('rejects malformed reflection catalog %j',data=>expect(()=>assertReaderResource('/data/metadata/reflection-catalog.json',data)).toThrow('Invalid'));
it('accepts the published reflection catalog, empty editions and declared canonical boundaries',()=>{assertReaderResource('/data/metadata/reflection-catalog.json',read('/data/metadata/reflection-catalog.json'));assertReaderResource('/data/metadata/reflection-catalog.json',{schemaVersion:1,languages:{en:[],fi:[1,114]}});});
