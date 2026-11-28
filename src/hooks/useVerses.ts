import type { Verse } from '../types';
import { useJsonResource,forgetJson } from './useJsonResource';
import {useEffect,useMemo} from 'react';
export function useVerses(chapterId: number,revision=0) {
  const result = useJsonResource<Verse[]>(`/data/verses/${chapterId}.json`,revision);
  // Page Arabic mode can use a file without embedded English. Chapter mode
  // displays that field, so it must recover rather than silently omit it.
  const missingEnglish=!!result.data&&result.data.some(verse=>verse.translation===undefined);
  useEffect(()=>{if(missingEnglish)forgetJson(`/data/verses/${chapterId}.json`);},[chapterId,missingEnglish,result.data]);
  return {
    verses: useMemo(()=>result.data&&!missingEnglish?[...result.data].sort((a,b)=>a.number-b.number):[],[result.data,missingEnglish]),
    loading: result.loading,
    error: result.error||(missingEnglish?'Missing embedded translation':null),
  };
}
