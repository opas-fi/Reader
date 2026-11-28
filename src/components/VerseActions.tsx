import {useTranslation} from 'react-i18next';
import CopyButton from './CopyButton';
import ReaderIcon from './ReaderIcon';
import {useReflections} from '../hooks/useReflections';
type Props={verseKey:string;arabic:string;translation:string;onPlay:()=>void;onReflection:()=>void;playing?:boolean;reflectionAvailable?:boolean;showReflection?:boolean;reflectionExpanded?:boolean};
export default function VerseActions({verseKey,arabic,translation,onPlay,onReflection,playing=false,reflectionAvailable=false,showReflection=true,reflectionExpanded=false}:Props){
 const {t}=useTranslation();
 return <div className="verse-actions" dir="ltr">
  <button className="verse-play" onClick={onPlay} title={playing?t('chapter.pause'):t('verse.play',{verse:verseKey})} aria-label={playing?t('chapter.pause'):t('verse.play',{verse:verseKey})}>{playing?'Ⅱ':'▶'}</button>
  {showReflection&&<button aria-expanded={reflectionExpanded} aria-controls={'reflection-details-'+verseKey.replace(':','-')} className="verse-reflect" disabled={!reflectionAvailable} onClick={onReflection} aria-label={t('verse.reflection',{verse:verseKey})} title={reflectionAvailable?t('verse.reflection',{verse:verseKey}):t('settings.no_reflection')}><ReaderIcon name="reflection"/>{t('settings.reflections')}</button>}
  <button disabled title={t('verse.tafsir_unavailable')} aria-label={t('verse.tafsir_unavailable')}>{t('verse.tafsir')}</button>
  <CopyButton className="copy-ar" text={arabic} label={t('chapter.copy_arabic')}/>
  {translation&&<CopyButton className="copy-trans" text={translation} label={t('chapter.copy_translation')}/>}
 </div>;
}

/** Page mode loads only the selected verse's chapter/language, using the shared cache. */
export function ReflectionVerseActions({reflectionLanguage,...props}:Omit<Props,'reflectionAvailable'>&{reflectionLanguage:string}){
 const [chapter,verse]=props.verseKey.split(':');
 const {reflections}=useReflections(Number(chapter),reflectionLanguage);
 return <VerseActions {...props} reflectionAvailable={Boolean(reflections?.[verse]?.trim())}/>;
}
