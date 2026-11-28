import HomeHero from '../components/HomeHero';
import {readReadingPosition,readingPositionHref} from '../utils/readingPosition';
import {readIntegerPreference} from '../utils/preferences';
import {useState} from 'react';
import {Link} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {useChapters} from '../hooks/useChapters';
import {filterChapters} from '../utils/filterChapters';
import ChapterGrid from '../components/ChapterGrid';
import {loadActiveTranslations} from '../utils/translationPreferences';
import {chapterTranslationName} from '../utils/chapterTranslationName';

export default function HomePage(){
 const {t}=useTranslation();
 const [revision,setRevision]=useState(0);
 const {chapters:catalog,loading,error}=useChapters(revision);
 const primaryTranslation=loadActiveTranslations()[0];
 const chapters=catalog.map(chapter=>({...chapter,translatedName:chapterTranslationName(chapter,primaryTranslation)}));
 const [query,setQuery]=useState('');
 const resume=readReadingPosition();
 const lastId=resume?.chapter??readIntegerPreference('lastChapterId',1,114,0);
 const targetId=lastId||1;
 const readerHref=`/chapter/${targetId}${resume?'?verse='+resume.verse:''}`;
 const entryChapter=chapters.find(chapter=>chapter.id===targetId);
 const filtered=filterChapters(chapters,query);
 return <main className="home-page home-desk" id="main-content" tabIndex={-1}>
  <HomeHero readerHref={readerHref}>
    <div className="home-entry-actions">
     <Link className={`home-primary ${lastId?'continue-btn':'home-start-btn'}`} to={resume?readingPositionHref(resume):`/chapter/${targetId}`}>{lastId?t('home.continue_reading'):t('home.start_reading')}<span aria-hidden="true"> →</span></Link>
     <Link className="page-mode-entry" to="/page/1">{t('home.browse_pages')}</Link>
    </div>
    <p className="continue-chapter">{entryChapter?<><span className="continue-arabic" lang="ar" dir="rtl">{entryChapter.nameArabic}</span><span aria-hidden="true"> · </span><span lang={primaryTranslation==='fi-legacy'?'fi':primaryTranslation}>{entryChapter.translatedName}</span></>:t('home.surah_number',{number:targetId})}</p>
    {resume&&<p className="continue-position">{resume.mode==='page'?t('home.resume_page',{page:resume.page,chapter:resume.chapter,verse:resume.verse}):t('home.resume_verse',{verse:resume.verse})}</p>}
  </HomeHero>
  <section className="home-index" aria-labelledby="home-index-title">
   <div className="home-index-heading"><h2 id="home-index-title">{t('home.contents')}</h2>{!loading&&!error&&<span className="home-index-count" aria-live="polite">{filtered.length} / 114</span>}</div>
   <div className="search-bar"><label htmlFor="surah-search">{t('search.placeholder')}</label><input id="surah-search" type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder={t('search.placeholder')} className="search-input"/></div>
   {loading&&<p className="state-msg" role="status">{t('common.loading')}</p>}
   {error&&<div className="state-msg" role="alert"><p>{t('home.load_error')}</p><button onClick={()=>setRevision(n=>n+1)}>{t('page_reader.retry')}</button></div>}
   {!loading&&!error&&filtered.length===0&&<p className="state-msg">{t('search.no_results',{query})}</p>}
   {!loading&&!error&&filtered.length>0&&<ChapterGrid chapters={filtered}/>}
  </section>
 </main>;
}
