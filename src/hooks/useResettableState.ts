import {useCallback,useState} from 'react';
import type {Dispatch,SetStateAction} from 'react';
/** Reset state with its owner; retain that owner's initial snapshot for request effects. */
export function useResettableState<T>(key:string,initial:T|(()=>T)){
 const initialize=()=>{const value=typeof initial==='function'?(initial as ()=>T)():initial;return {key,value,initial:value};};
 const [entry,setEntry]=useState(initialize);
 let current=entry;
 if(entry.key!==key){current=initialize();setEntry(current);}
 const update:Dispatch<SetStateAction<T>>=useCallback(next=>{
  setEntry(current=>{
   if(current.key!==key)return current;
   const value=typeof next==='function'?(next as (value:T)=>T)(current.value):next;
   return Object.is(value,current.value)?current:{...current,value};
  });
 },[key]);
 return [current.value,update,current.initial] as const;
}
