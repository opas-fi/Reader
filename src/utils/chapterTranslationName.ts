import finnish from '../data/metadata/chapter-names-fi.json';
import type {Chapter} from '../types';
const names:Readonly<Record<string,string>>=finnish.names;
/** Names follow the primary text edition, independently of interface labels. */
export function chapterTranslationName(chapter:Chapter,translation:string){
 return translation==='fi'||translation==='fi-legacy'
  ? names[String(chapter.id)]??chapter.translatedName
  : chapter.translatedName;
}
