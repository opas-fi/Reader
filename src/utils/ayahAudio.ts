import {publicAssetUrl} from './publicAssetUrl';
import {loadJson} from '../hooks/useJsonResource';
export interface AyahVerse {
 verseKey:string;audioUrl:string;
 words:{position:number;text:string}[];
 segments:{from:number;to:number;positions:number[];range:number[]}[];
 issues:string[];
}
export interface AyahChapter {schemaVersion:number;reciterId:number;chapterId:number;sourceHash:string;verses:AyahVerse[]}
export interface AyahPosition {verse:string|null;word:number|null;words:number[]}
export const emptyAyahPosition=():AyahPosition=>({verse:null,word:null,words:[]});
export function ayahPosition(verse:AyahVerse,ms:number):AyahPosition{
 const words=verse.segments.find(s=>ms>=s.from&&ms<s.to)?.positions??[];
 return {verse:verse.verseKey,word:words[0]??null,words};
}
export async function loadAyahChapter(reciter:number,chapter:number){
 const data=await loadJson<AyahChapter>(`/data/ayah-audio/${reciter}/${chapter}.json`);
 return data;
}
export async function resolveAyah(reciter:number,key:string){
 const chapter=Number(key.split(':')[0]);
 const data=await loadAyahChapter(reciter,chapter),verse=data.verses.find(v=>v.verseKey===key);
 if(!verse)throw Error('Missing matching verse MP3');
 const manifest=await loadJson<Record<string,{url:string;providerUrl:string}>>('/ayah-audio-manifest.json');
 const local=manifest[reciter+'/'+key];
 return {...verse,url:publicAssetUrl(local?.url??verse.audioUrl)};
}
