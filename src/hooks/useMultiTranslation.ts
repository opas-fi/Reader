import {useCallback,useEffect,useMemo,useState} from 'react';
import type {TranslationLang} from '../types';
import {cachedJson,loadJson,forgetJson} from './useJsonResource';
import {debugDiagnostic} from '../utils/debugDiagnostic';
import {useResettableState} from './useResettableState';
type Entry={number:number;text:string};
export function useMultiTranslation(chapterId:number,langs:TranslationLang[],englishFallback:{[index:number]:string}={}){
 const languageKey=langs.join(','),key=chapterId+'/'+languageKey,expectedCount=Object.keys(englishFallback).length;
 const codes=useMemo(()=>languageKey.split(',').filter(code=>code&&code!=='en'),[languageKey]);
 const [attempt,setAttempt]=useState(0);
 const assemble=useCallback(()=>{
  const texts:Record<string,string[]>={},failed:string[]=[];
  for(const code of codes){
   const url='/data/translations/'+code+'/'+chapterId+'.json',data=cachedJson<Entry[]>(url),ordered:string[]=[];
   let valid=Array.isArray(data)&&data.length>0&&(!expectedCount||data.length===expectedCount);
   if(valid)for(const entry of data!){
    if(!entry||!Number.isInteger(entry.number)||entry.number<1||entry.number>data!.length||typeof entry.text!=='string'||!entry.text.trim()||ordered[entry.number-1]!==undefined){valid=false;break;}
    ordered[entry.number-1]=entry.text;
   }
   if(!valid){texts[code]=[];failed.push(code);debugDiagnostic(url,'Translation unavailable or incomplete');}else texts[code]=ordered;
  }
  return {key,texts,failed,loading:false};
 },[codes,chapterId,key,expectedCount]);
 const [state,setState,initial]=useResettableState(key+'/'+attempt+'/'+expectedCount,()=>codes.every(code=>cachedJson('/data/translations/'+code+'/'+chapterId+'.json')!==undefined)?assemble():{key,texts:{} as Record<string,string[]>,failed:[] as string[],loading:true});
 const retry=useCallback(()=>{for(const code of state.failed)forgetJson('/data/translations/'+code+'/'+chapterId+'.json');setAttempt(n=>n+1);},[state.failed,chapterId]);
 useEffect(()=>{
  let cancelled=false;
  if(!initial.loading)return;
  void Promise.allSettled(codes.map(code=>loadJson<Entry[]>('/data/translations/'+code+'/'+chapterId+'.json'))).then(()=>{if(!cancelled)setState(assemble());});
  return()=>{cancelled=true;};
 },[chapterId,codes,assemble,setState,attempt,initial.loading]);
 const texts:Record<string,string[]>={...state.texts};
 if(langs.includes('en'))texts.en=Object.values(englishFallback);
 return {texts,failed:state.failed,loading:state.loading,retry};
}
