import {RECITERS} from '../types';
import {debugDiagnostic} from './debugDiagnostic';

// Successful reads retain the last known value for a later read failure.
// Failed writes take precedence over stale persisted values for this session.
const memory=new Map<string,string>();
const unsaved=new Set<string>();
export function getPreference(key:string):string|null{
 if(unsaved.has(key))return memory.get(key)!;
 try{
  const value=window.localStorage.getItem(key);
  if(value===null)memory.delete(key);else memory.set(key,value);
  return value;
 }catch(error){debugDiagnostic('preference read: '+key,error);return memory.get(key)??null;}
}
export function setPreference(key:string,value:string):void{
 memory.set(key,value);
 try{window.localStorage.setItem(key,value);unsaved.delete(key);}
 catch(error){unsaved.add(key);debugDiagnostic('preference write: '+key,error);}
}
export function readEnumPreference<T extends string>(key:string,allowed:readonly T[],fallback:T):T{
 const value=getPreference(key);
 return allowed.includes(value as T)?value as T:fallback;
}
export function readIntegerPreference(key:string,min:number,max:number,fallback:number):number{
 const raw=getPreference(key),value=raw===null||!raw.trim()?NaN:Number(raw);
 return Number.isInteger(value)&&value>=min&&value<=max?value:fallback;
}
export function readReciterPreference():number{
 const id=readIntegerPreference('reciterId',1,Number.MAX_SAFE_INTEGER,RECITERS[0].id);
 return RECITERS.find(reciter=>reciter.id===id)?.id??RECITERS[0].id;
}
