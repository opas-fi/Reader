import {pageForVerse,verseCounts} from './pageNavigation';
import {getPreference,setPreference} from './preferences';
import {saveLastVisited} from './lastVisited';
export interface ReadingPosition {schemaVersion:1;mode:'chapter'|'page';chapter:number;verse:number;page:number}
export function validReadingVerse(chapter:unknown,verse:unknown):boolean {
 return typeof chapter==='number'&&Number.isInteger(chapter)&&chapter>=1&&chapter<=114&&typeof verse==='number'&&Number.isInteger(verse)&&verse>=1&&verse<=verseCounts[chapter-1];
}
export function readReadingPosition():ReadingPosition|null {
 const raw=getPreference('readingPosition');if(!raw)return null;
 try{
  const value=JSON.parse(raw) as Partial<ReadingPosition>|null;
  if(!value||value.schemaVersion!==1||(value.mode!=='chapter'&&value.mode!=='page')||!validReadingVerse(value.chapter,value.verse))return null;
  const position=value as ReadingPosition;
  return position.page===pageForVerse({surah:position.chapter,verse:position.verse})?position:null;
 }catch{return null;}
}
export function saveReadingPosition(mode:ReadingPosition['mode'],chapter:number,verse:number):void {
 if(!validReadingVerse(chapter,verse))return;
 const position:ReadingPosition={schemaVersion:1,mode,chapter,verse,page:pageForVerse({surah:chapter,verse})};
 const serialized=JSON.stringify(position);
 if(getPreference('readingPosition')!==serialized)setPreference('readingPosition',serialized);
 if(getPreference('lastChapterId')!==String(chapter))saveLastVisited(chapter);
}
export function readingPositionHref(position:ReadingPosition):string {
 return position.mode==='chapter'?`/chapter/${position.chapter}?verse=${position.verse}`:`/page/${position.page}?verse=${position.chapter}:${position.verse}`;
}
