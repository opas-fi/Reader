import {getPreference} from '../utils/preferences';
import {useEffect,useRef,useState} from 'react';
import {useTranslation} from 'react-i18next';
import {useReflections} from '../hooks/useReflections';
import {useJsonResource} from '../hooks/useJsonResource';
import CopyButton from './CopyButton';
export default function VerseReflection({verseKey,onClose,initialLanguage,visibleTranslations=[]}:{verseKey:string;arabic?:string;onClose:()=>void;initialLanguage?:string;visibleTranslations?:string[]}){
 const {t}=useTranslation(),ref=useRef<HTMLElement>(null);
 const [language,setLanguage]=useState(initialLanguage??(getPreference('reflectionLang')==='en'?'en':'fi'));
 const [chapter,verse]=verseKey.split(':').map(Number),id='reflection-details-'+verseKey.replace(':','-');
 const {reflections,reflectionsLoaded}=useReflections(chapter,language);
 const edition=language==='fi'&&visibleTranslations.includes('fi-legacy')?'fi-legacy':language;
 const context=useJsonResource<{number:number;text?:string;translation?:string}[]>(language==='en'?'/data/verses/'+chapter+'.json':'/data/translations/'+edition+'/'+chapter+'.json');
 const entry=Array.isArray(context.data)?context.data.find(row=>row.number===verse):undefined;
 const translated=language==='en'?entry?.translation:entry?.text;
 const alreadyVisible=visibleTranslations.some(code=>code===language||(language==='fi'&&code==='fi-legacy'));
 const text=reflections?.[String(verse)]?.trim();
 useEffect(()=>{ref.current!.scrollIntoView?.({block:'nearest'});},[]);
 const close=()=>{onClose();document.querySelector<HTMLButtonElement>('[aria-controls="'+id+'"]')?.focus();};
 return <section ref={ref} id={id} role="region" aria-label={t('settings.reflection_for_verse')+' · '+verseKey} className="verse-reflection-details" dir="ltr" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();close();}}}>
  <div className="verse-reflection-heading"><h3>{t('settings.reflection_for_verse')} · {verseKey}</h3><button onClick={close} aria-label={t('common.close')}>×</button></div>
  <label>{t('settings.reflection_language')}<select value={language} onChange={e=>setLanguage(e.target.value)}><option value="fi">Suomi</option><option value="en">English</option></select></label>
  {!alreadyVisible&&typeof translated==='string'&&translated.trim()&&<p className="verse-reflection-context" lang={language}>{translated}</p>}
  {!reflectionsLoaded?<p role="status">{t('common.loading')}</p>:text?<><p className="verse-details-text" lang={language}>{text}</p><CopyButton text={text} label={t('chapter.copy_reflection')} className="copy-reflection"/></>:null}
 </section>;
}
