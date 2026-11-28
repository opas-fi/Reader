import {useCallback,useEffect,useMemo,useState} from 'react';
import {cachedJson,forgetJson,loadJson,useJsonResource} from './useJsonResource';
import {useResettableState} from './useResettableState';
import {pagePositions} from '../utils/pageNavigation';
export interface ReflectionCatalog {schemaVersion:1;languages:Record<string,number[]>}
const CATALOG='/data/metadata/reflection-catalog.json';
type ReflectionMap=Record<string,string>;
function texts(chapter:number,data:ReflectionMap){return Object.fromEntries(Object.entries(data).filter(([,value])=>value.trim()).map(([verse,value])=>[chapter+':'+verse,value.trim()]));}
/** Availability is declared by the published catalog; a missing declared file is recoverable failure. */
export function usePageReflections(page:number,language:string){
 const enabled=Number.isInteger(page)&&page>=1&&page<=604&&language!=='none';
 const [catalogRevision,setCatalogRevision]=useState(0);
 const catalog=useJsonResource<ReflectionCatalog>(enabled?CATALOG:null,catalogRevision);
 const required=useMemo(()=>enabled&&catalog.data?[...new Set(pagePositions(page).map(p=>p.surah))].filter(chapter=>(catalog.data!.languages[language]??[]).includes(chapter)):[],[enabled,page,language,catalog.data]);
 const owner=page+'/'+language;
 const [state,setState]=useResettableState(owner+'/'+required.join(','),()=>{
  const content:ReflectionMap={},pending:number[]=[];
  for(const chapter of required){const data=cachedJson<ReflectionMap>('/data/reflections/'+language+'/'+chapter+'.json');if(data===undefined)pending.push(chapter);else Object.assign(content,texts(chapter,data));}
  return {content,pending,requests:pending,failed:[] as number[]};
 });
 useEffect(()=>{
  let cancelled=false;
  for(const chapter of state.requests){
   void loadJson<ReflectionMap>('/data/reflections/'+language+'/'+chapter+'.json').then(data=>{
    if(!cancelled)setState(current=>({...current,content:{...current.content,...texts(chapter,data)},pending:current.pending.filter(c=>c!==chapter)}));
   }).catch(()=>{if(!cancelled)setState(current=>({...current,failed:[...current.failed,chapter],pending:current.pending.filter(c=>c!==chapter)}));});
  }
  return ()=>{cancelled=true;};
 },[language,state.requests,setState]);
 const retry=useCallback(()=>{
  if(catalog.error){forgetJson(CATALOG);setCatalogRevision(n=>n+1);}
  else{for(const chapter of state.failed)forgetJson('/data/reflections/'+language+'/'+chapter+'.json');setState(current=>{const requests=[...current.pending,...current.failed];return {...current,requests,pending:requests,failed:[]};});}
 },[catalog.error,state.failed,language,setState]);
 return {reflections:state.content,loading:enabled&&(catalog.loading||state.pending.length>0),error:enabled&&(!!catalog.error||state.failed.length>0),retry};
}

