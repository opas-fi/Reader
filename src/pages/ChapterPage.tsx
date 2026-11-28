import ChapterSettingsSheet from '../components/ChapterSettingsSheet';
import {useChapterPlayback} from '../hooks/useChapterPlayback';
import {useResettableState} from '../hooks/useResettableState';
import AudioSourceBadge from '../components/AudioSourceBadge';
import {isHostedAudio} from '../utils/audioHosting';
import {getPreference,setPreference,readReciterPreference,readIntegerPreference,readEnumPreference} from '../utils/preferences';
import ReflectionControls from '../components/ReflectionControls';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  useParams,
  Link,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useChapters } from '../hooks/useChapters';
import { useVerses } from '../hooks/useVerses';
import {useJsonResource,forgetJson} from '../hooks/useJsonResource';
import type {AyahChapter} from '../utils/ayahAudio';
import AyahAudio from '../components/AyahAudio';
import PlaybackRecovery from '../components/PlaybackRecovery';
import ReaderHomeLink from '../components/ReaderHomeLink';
import { useMultiTranslation } from '../hooks/useMultiTranslation';
import { useReflections } from '../hooks/useReflections';
import ChapterVerse from '../components/ChapterVerse';
import type {Verse} from '../types';
const NO_ACTIVE_WORDS:number[]=[];
import MiniPlayer from '../components/MiniPlayer';
import SurahInfo from '../components/SurahInfo';
import TranslationPicker from '../components/TranslationPicker';
import {useReadingPosition} from '../hooks/useReadingPosition';
import { TRANSLATION_LANGUAGES, RECITERS } from '../types';
import { SUPPORTED_LANGUAGES, setLanguage } from '../i18n';
import '../reader-header.css';
import ReaderIcon from '../components/ReaderIcon';
import ReaderPreferences from '../components/ReaderPreferences';
import { ReaderShell, ReaderHeader } from '../components/ReaderLayout';
import { readingScrollDelta,scrollChapterBy } from '../utils/readingScroll';
import { useWords } from '../hooks/useWords';
import { loadActiveTranslations } from '../utils/translationPreferences';


interface ChapterPageProps {
  theme?: string;
  isDark?: boolean;
  onToggleTheme?: () => void;
  bgPreset?: string;
  onBgPresetChange?: (id: string) => void;
}

export default function ChapterPage({
  isDark = false,
  onToggleTheme,
  bgPreset = 'default',
  onBgPresetChange,
}: ChapterPageProps) {
  const { id } = useParams<{ id: string }>();
  const chapterId = Number(id);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedVerse = Number(searchParams.get('verse') ?? 1);
  const { t, i18n } = useTranslation();
  const [resourceRevision,setResourceRevision]=useState(0);
  const { chapters, loading: catalogLoading, error: catalogError } = useChapters(resourceRevision);
  const { verses, loading, error } = useVerses(chapterId,resourceRevision);
  const chapterWords = useWords(chapterId);

  const [reciterId, setReciterId] = useState<number>(() =>
    readReciterPreference(),
  );
  // Saved IDs are validated; selection options come from the same catalog.
  const reciter = RECITERS.find((r) => r.id === reciterId)!;

  const ayahData=useJsonResource<AyahChapter>(`/data/ayah-audio/${reciter.id}/${chapterId}.json`,resourceRevision);
  const audioManifest=useJsonResource<Record<string,{url:string}>>('/ayah-audio-manifest.json',resourceRevision);
  const data=ayahData.data;
  const metadataError=ayahData.error;
  // Multi-translation: array of active language codes
  const [activeTranslations, setActiveTranslations] = useState<string[]>(
    loadActiveTranslations,
  );

  // Build en fallback map from verse data (English is embedded in verses)
  const enFallback = Object.fromEntries(
    verses.map((v, i) => [i, v.translation]),
  );
  const {texts:transTexts,failed:failedTranslations,retry:retryTranslations} = useMultiTranslation(
    chapterId,
    activeTranslations,
    enFallback,
  );

  // Font size level: -2 … +3, stored in localStorage
  const [fontLevel, setFontLevel] = useState<number>(() =>
    readIntegerPreference('fontLevel',-2,3,0),
  );
  // Hide Arabic text toggle
  const [showArabic, setShowArabic] = useState<boolean>(
    () => getPreference('showArabic') !== 'false',
  );
  // Hide translation toggle
  const [showTrans, setShowTrans] = useState<boolean>(
    () => getPreference('showTrans') !== 'false',
  );

  // Reflections language: 'none' (off) | 'en' | 'fi' — stored in localStorage
  // This replaces the old showReflections toggle + derived reflectionLang
  const [reflectionLang, setReflectionLang] = useState<string>(
    () => readEnumPreference('reflectionLang',['none','en','fi'] as const,'none'),
  );
  const showReflections = reflectionLang !== 'none';
  const detailLanguage=reflectionLang==='en'||(reflectionLang==='none'&&getPreference('reflectionPreferredLang')==='en')?'en':'fi';

  // Always load both languages to know if data exists for this surah
  const { reflections: reflectionsEn } = useReflections(chapterId, 'en');
  const { reflections: reflectionsFi } = useReflections(chapterId, 'fi');
  const hasAnyReflections = reflectionsEn !== null || reflectionsFi !== null;
  const reflections =
    reflectionLang === 'en'
      ? reflectionsEn
      : reflectionLang === 'fi'
        ? reflectionsFi
        : null;

  const changeReflectionLang = (lang: string) => {
    setReflectionLang(lang);
    setPreference('reflectionLang', lang);
  };

  // Apply font level via CSS custom properties
  useEffect(() => {
    const arabicBase = 1.8 + fontLevel * 0.2;
    const transBase = 1.25 + fontLevel * 0.12;
    document.documentElement.style.setProperty(
      '--arabic-font-size',
      `${arabicBase}rem`,
    );
    document.documentElement.style.setProperty(
      '--trans-font-size',
      `${transBase}rem`,
    );
  }, [fontLevel]);

  const changeFontLevel = (delta: number) => {
    const next = Math.max(-2, Math.min(3, fontLevel + delta));
    setFontLevel(next);
    setPreference('fontLevel', String(next));
  };

  const {player,selectedVerse,setSelectedVerse,playback,playbackState,setPlaybackState,onPosition,seekToVerse,playVerse}=useChapterPlayback({chapterId,requestedVerse,verses,loading});
  const [reflectionVerse,setReflectionVerse]=useResettableState<{key:string;arabic:string}|null>(chapterId+'/'+showReflections,null);
  const [firstVisibleVerseKey,setFirstVisibleVerseKey]=useResettableState<string|null>(String(chapterId),null);
  const activeVerseRef=useRef<HTMLLIElement|null>(null),announceRef=useRef<HTMLDivElement|null>(null);
  const followedVerse=useRef<string|null>(null);
  const contentRef=useRef<HTMLDivElement>(null);
  useReadingPosition({owner:chapterId+'/'+requestedVerse,mode:'chapter',chapter:chapterId,verse:selectedVerse,ready:!catalogLoading&&!catalogError&&!loading&&!error&&verses.length>0&&verses[0].key.startsWith(chapterId+':'),playing:playbackState.playing,scrollRef:contentRef});
  // Track first visible verse while scrolling (throttled)
  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const items = document.querySelectorAll<HTMLElement>(
          '.verse-item[id^="v"]',
        );
        for (const el of items) {
          const rect = el.getBoundingClientRect();
          if (rect.top >= 0 && rect.top < window.innerHeight * 0.6) {
            const num = el.id.slice(1);
            setFirstVisibleVerseKey(`${chapterId}:${num}`);
            break;
          }
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    const content=contentRef.current!;
    content.addEventListener('scroll',onScroll,{passive:true});
    return () => {
      window.removeEventListener('scroll', onScroll);
      content.removeEventListener('scroll',onScroll);
      cancelAnimationFrame(rafId);
    };
  }, [chapterId,setFirstVisibleVerseKey]);

  const activeVerseKey=playback.verse,activeWordPos=playback.word;
  const selectedAudio=data?.verses.find(v=>v.verseKey===`${chapterId}:${selectedVerse}`);
  const audioUrl=audioManifest.data?.[reciter.id+'/'+selectedAudio?.verseKey]?.url??selectedAudio?.audioUrl??'';
  const reflectVerse=useCallback((verse:Verse)=>setReflectionVerse(current=>current?.key===verse.key?null:{key:verse.key,arabic:verse.arabic}),[setReflectionVerse]);
  // Auto-scroll to active verse while audio plays
  useEffect(() => {
    if(!activeVerseKey||(activeWordPos===null&&followedVerse.current===activeVerseKey))return;
    followedVerse.current=activeVerseKey;
    const active =
      activeVerseRef.current?.querySelector<HTMLElement>('.word-active') ??
      activeVerseRef.current;
    if (!active) return;
    // An active chapter audio element is rendered with both reader bars.
    const headerBottom = document
      .querySelector('.reader-bar')!
      .getBoundingClientRect().bottom;
    const footerTop = document
      .querySelector('.bottom-player')!
      .getBoundingClientRect().top;
    const rect = active.getBoundingClientRect();
    const delta = readingScrollDelta(rect, headerBottom, footerTop);
    if (delta) scrollChapterBy(delta);
  }, [activeVerseKey, activeWordPos, reciter.id]);

  const chapter = chapters.find((c) => c.id === chapterId);
  const prevId = chapterId > 1 ? chapterId - 1 : null;
  const nextId = chapterId < 114 ? chapterId + 1 : null;
  const actualAudioSource=playbackState.source||audioUrl;
  const isLocalAudio = isHostedAudio(actualAudioSource);
  const [settingsOpen, setSettingsOpen] = useResettableState<string | false>(String(chapterId),false);
  // Mobile settings sheet complements the direct toolbar controls.
  const [mobileMenuOpen, setMobileMenuOpen] = useResettableState(String(chapterId),false);
  const preferences = (
    <ReaderPreferences
      fontLevel={fontLevel}
      showArabic={showArabic}
      showTrans={showTrans}
      isDark={isDark}
      bgPreset={bgPreset}
      onFont={changeFontLevel}
      onArabic={(value) => {
        setShowArabic(value);
        setPreference('showArabic', String(value));
      }}
      onTranslation={(value) => {
        setShowTrans(value);
        setPreference('showTrans', String(value));
      }}
      onBackground={(id) => onBgPresetChange?.(id)}
    />
  );
  useEffect(() => {
    const closeMenus = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        const opener=event.target instanceof Element?event.target.closest('.rbar-panel')?.previousElementSibling:null;
        if(opener instanceof HTMLButtonElement)opener.focus();
        setSettingsOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', closeMenus);
    return () => window.removeEventListener('keydown', closeMenus);
  }, [setSettingsOpen,setMobileMenuOpen]);

  return (
    <ReaderShell className="chapter-page reader-viewport">
      <div
        ref={announceRef}
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      />

      {!chapter && (
        <ReaderHeader className="reader-bar" role="banner">
          <div className="rbar-left">
            <ReaderHomeLink className="rbar-back"/>
            <span>{t('nav.chapters')}</span>
          </div>
        </ReaderHeader>
      )}
      {chapter && (
        <>
          {/* ── Sticky reader bar: always visible, replaces old header ── */}
          <ReaderHeader className="reader-bar" role="banner">
            {/* Left: back + surah selector */}
            <div className="rbar-left">
              <ReaderHomeLink className="rbar-back"/>
              {/* Surah dropdown — click to jump to any surah */}
              <select
                className="rbar-surah-select"
                value={chapterId}
                onChange={(e) => navigate(`/chapter/${e.target.value}`)}
                aria-label={t('nav.chapters')}
              >
                {chapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.id}. {ch.nameSimple}
                  </option>
                ))}
              </select>
              <label className="rbar-verse-jump">
                <span>{t('chapter.verse_number', { number: '' })}</span>
                <select
                  value={selectedVerse}
                  aria-label={t('chapter.verse_number', { number: '' })}
                  onChange={(e) => {
                    setSelectedVerse(Number(e.target.value));
                    if (document.querySelector('audio')?.paused === false)
                      seekToVerse(`${chapterId}:${e.target.value}`);
                    document
                      .getElementById('v' + e.target.value)
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                >
                  {verses.map((v) => (
                    <option key={v.number} value={v.number}>
                      {v.number}
                    </option>
                  ))}
                </select>
              </label>
              <span className="rbar-meta rbar-meta-desktop">
                {chapter.versesCount} {t('chapter.verses')}
              </span>
            </div>

            {/* Desktop value controls become an icon rail on mobile. */}
            <div className="rbar-right">
              {/* Reciter picker */}
              <div className="rbar-icon-group">
                <button
                  className={`rbar-ctrl-btn${settingsOpen === 'reciter' ? ' active' : ''}`}
                  onClick={() =>
                    setSettingsOpen(
                      settingsOpen === 'reciter' ? false : 'reciter',
                    )
                  }
                  aria-label={t('settings.reciter')}
                  aria-expanded={settingsOpen === 'reciter'}
                >
                  <ReaderIcon name="audio" />
                  <span className="rbar-choice">
                    <span className="rbar-choice-label">
                      {t('settings.reciter')}
                    </span>
                    <strong>{reciter.name}</strong>
                  </span>
                  <span className="rbar-ctrl-badge">
                    {isLocalAudio ? '●' : '○'}
                  </span>
                  <svg width="10" height="10" viewBox="0 0 10 6">
                    <path d="M0 0l5 6 5-6z" fill="currentColor" />
                  </svg>
                </button>
                {settingsOpen === 'reciter' && (
                  <div className="rbar-panel">
                    <p className="rbar-panel-label">{t('settings.reciter')}</p>
                    <select
                      aria-label={t('settings.reciter')}
                      className="styled-select"
                      value={reciterId}
                      autoFocus
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setReciterId(v);
                        setPreference('reciterId', String(v));
                        setSettingsOpen(false);
                      }}
                    >
                      {RECITERS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                    <AudioSourceBadge source={actualAudioSource}/>
                    <details className="audio-source-debug"><summary>{t('audio.source')}</summary><span>{playbackState.source}</span></details>
                  </div>
                )}
              </div>

              {/* Translation picker */}
              <div className="rbar-icon-group">
                <button
                  className={`rbar-ctrl-btn${settingsOpen === 'trans' ? ' active' : ''}`}
                  onClick={() =>
                    setSettingsOpen(settingsOpen === 'trans' ? false : 'trans')
                  }
                  aria-label={t('chapter.translation')}
                  aria-expanded={settingsOpen === 'trans'}
                >
                  <ReaderIcon name="translation" />
                  <span className="rbar-choice">
                    <span className="rbar-choice-label">
                      {t('chapter.translation')}
                    </span>
                    <strong>
                      {activeTranslations
                        .map(
                          (code) =>
                            TRANSLATION_LANGUAGES.find((l) => l.code === code)!
                              .label,
                        )
                        .join(', ')}
                    </strong>
                  </span>
                  <svg width="10" height="10" viewBox="0 0 10 6">
                    <path d="M0 0l5 6 5-6z" fill="currentColor" />
                  </svg>
                </button>
                {settingsOpen === 'trans' && (
                  <div className="rbar-panel">
                    <p className="rbar-panel-label">
                      {t('chapter.translation')}
                    </p>
                    <TranslationPicker
                      compact
                      languages={TRANSLATION_LANGUAGES}
                      active={activeTranslations}
                      onChange={(langs) => {
                        setActiveTranslations(langs);
                        setPreference(
                          'activeTranslations',
                          JSON.stringify(langs),
                        );
                      }}
                    />
                  </div>
                )}
              </div>

              {/* View: font size + show/hide */}
              <div className="rbar-icon-group">
                <button
                  className={`rbar-ctrl-btn${settingsOpen === 'view' ? ' active' : ''}`}
                  onClick={() =>
                    setSettingsOpen(settingsOpen === 'view' ? false : 'view')
                  }
                  aria-label={t('settings.view_settings')}
                  aria-expanded={settingsOpen === 'view'}
                >
                  <ReaderIcon name="view" />
                  <span>{t('settings.view_settings')}</span>
                  <svg width="10" height="10" viewBox="0 0 10 6">
                    <path d="M0 0l5 6 5-6z" fill="currentColor" />
                  </svg>
                </button>
                {settingsOpen === 'view' && (
                  <div className="rbar-panel rbar-panel-view">
                    <p className="rbar-panel-label">
                      {t('settings.view_settings')}
                    </p>
                    {preferences}
                  </div>
                )}
              </div>

              {/* 💬 Reflections — dropdown to pick language (none/en/fi); only when data exists */}
              {
                <div className="rbar-icon-group">
                  <button
                    className={`rbar-ctrl-btn${settingsOpen === 'reflect' ? ' active' : ''}${showReflections ? ' rbar-reflect-active' : ''}`}
                    onClick={() =>
                      setSettingsOpen(
                        settingsOpen === 'reflect' ? false : 'reflect',
                      )
                    }
                    aria-label={t('settings.reflections')}
                    aria-expanded={settingsOpen === 'reflect'}
                  >
                    <ReaderIcon name="reflection" />{' '}
                    <span>{t('settings.reflections')}</span>
                    <svg width="10" height="10" viewBox="0 0 10 6">
                      <path d="M0 0l5 6 5-6z" fill="currentColor" />
                    </svg>
                  </button>
                  {settingsOpen === 'reflect' && (
                    <div className="rbar-panel">
                      <p className="rbar-panel-label">
                        {t('settings.reflections')}
                      </p>
                      {!hasAnyReflections && (
                        <p>{t('settings.no_reflection')}</p>
                      )}
                      <ReflectionControls
                        value={reflectionLang}
                        onChange={changeReflectionLang}
                      />
                    </div>
                  )}
                </div>
              }

              <div className="rbar-divider" />

              <button
                className="rbar-mobile-menu-btn"
                onClick={() => setMobileMenuOpen(true)}
                aria-label={t('settings.label')}
                aria-expanded={mobileMenuOpen}
              >
                <ReaderIcon name="settings" />
              </button>
              {/* Theme toggle */}
              <button
                className="rbar-ctrl-btn rbar-ctrl-sm"
                onClick={onToggleTheme}
                aria-label={
                  isDark ? t('settings.light_mode') : t('settings.dark_mode')
                }
                title={
                  isDark ? t('settings.light_mode') : t('settings.dark_mode')
                }
              >
                <ReaderIcon name={isDark ? 'sun' : 'moon'} />
              </button>

              {/* Globe + language select */}
              <div className="lang-selector-wrap">
                <svg
                  className="lang-globe-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                <select
                  className="nav-lang-select rbar-lang"
                  value={i18n.language}
                  onChange={(e) => setLanguage(e.target.value)}
                  aria-label={t('lang.select')}
                >
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </ReaderHeader>

          {/* Click-outside to close panels */}
          {settingsOpen && (
            <div
              className="rbar-overlay"
              onClick={() => setSettingsOpen(false)}
              aria-hidden="true"
            />
          )}

          {/* Mobile settings bottom sheet */}
          {mobileMenuOpen&&<ChapterSettingsSheet
            chapterId={chapterId} selectedVerse={selectedVerse}
            activeTranslations={activeTranslations} onTranslations={codes=>{setActiveTranslations(codes);setPreference('activeTranslations',JSON.stringify(codes));}}
            reflectionLang={reflectionLang} hasAnyReflections={hasAnyReflections} onReflection={changeReflectionLang}
            reciterId={reciterId} onReciter={id=>{setReciterId(id);setPreference('reciterId',String(id));}}
            actualAudioSource={actualAudioSource} assignedSource={playbackState.source} preferences={preferences}
            isDark={isDark} onToggleTheme={onToggleTheme} onClose={()=>setMobileMenuOpen(false)}
          />}

          {/* Hidden audio element — UI is in the bottom bar */}
          <div className="audio-hidden">
            <AyahAudio ref={player} reciterId={reciter.id} verseKeys={verses.map(v=>v.key)} onPosition={onPosition} onState={setPlaybackState}/>
          </div>

        </>
      )}

      <div className="chapter-content" ref={contentRef} tabIndex={0} role="region" aria-label={t('chapter.verses_aria')}>
      {chapter&&<SurahInfo chapterId={chapterId}/>}
      {(metadataError || audioManifest.error || playbackState.error) && (
        <PlaybackRecovery verse={playbackState.targetVerse || chapterId+':'+selectedVerse} onRetry={()=>{if(playbackState.error)player.current?.retry();else{forgetJson('/data/ayah-audio/'+reciter.id+'/'+chapterId+'.json');forgetJson('/ayah-audio-manifest.json');setResourceRevision(n=>n+1);}}}/>
      )}
      {(loading || catalogLoading) && (
        <p className="state-msg" role="status">
          {t('common.loading')}
        </p>
      )}
      {(error || catalogError) && (
        <div className="state-msg" role="alert"><button onClick={()=>setResourceRevision(n=>n+1)}>{t('page_reader.retry')}</button></div>
      )}

      {failedTranslations.length>0&&<div className="state-msg"><button onClick={retryTranslations} aria-label={t('chapter.translation')+' · '+t('page_reader.retry')}>{t('chapter.translation')} · {t('page_reader.retry')}</button></div>}
      {!loading && !error && (
        <ol className="verse-list" aria-label={t('chapter.verses_aria')}>
          {verses.map((verse,idx)=><ChapterVerse key={verse.id} verse={verse} words={chapterWords[verse.key]} active={verse.key===activeVerseKey} activeWords={verse.key===activeVerseKey?playback.words:NO_ACTIVE_WORDS} playing={playbackState.playing&&(verse.key===activeVerseKey||(playbackState.basmala&&selectedVerse===verse.number))} showArabic={showArabic} showTrans={showTrans} firstCode={activeTranslations[0]} firstText={activeTranslations[0]==='en'?verse.translation:(transTexts[activeTranslations[0]]?.[idx]??'')} secondCode={activeTranslations[1]} secondText={activeTranslations[1]==='en'?verse.translation:(transTexts[activeTranslations[1]]?.[idx]??'')} showReflectionAction={!showReflections} reflectionExpanded={reflectionVerse?.key===verse.key} reflectionLanguage={detailLanguage} reflectionAvailable={Boolean((detailLanguage==='en'?reflectionsEn:reflectionsFi)?.[String(verse.number)]?.trim())} reflection={showReflections?(reflections?.[String(verse.number)]?.trim() ?? ''):undefined} activeRef={activeVerseRef} onPlay={playVerse} onReflection={reflectVerse}/>)}

        </ol>
      )}

      <nav className="chapter-nav" aria-label={t('nav.chapter_nav')}>
        {prevId && (
          <Link to={`/chapter/${prevId}`} className="chapter-nav-btn">
            ← {chapters.find((c) => c.id === prevId)?.nameSimple}
          </Link>
        )}
        {nextId && (
          <Link to={`/chapter/${nextId}`} className="chapter-nav-btn">
            {chapters.find((c) => c.id === nextId)?.nameSimple} →
          </Link>
        )}
      </nav>
      </div>

      {/* Floating mini-player — appears when the main player scrolls out of view */}
      {chapter && (
        <MiniPlayer
          playing={playbackState.playing}
          busy={playbackState.busy}
          ready={!loading&&!error&&!ayahData.loading&&!audioManifest.loading&&!!selectedAudio&&!playbackState.busy}
          activeVerseKey={activeVerseKey}
          selectedVerse={selectedVerse}
          chapterId={chapterId}
          chapterName={chapter.nameSimple}
          chapterArabic={chapter.nameArabic}
          audioUrl={audioUrl}
          reciterName={reciter.name}
          prevId={prevId}
          nextId={nextId}
          firstVisibleVerseKey={firstVisibleVerseKey}
          onToggle={()=>player.current?.toggle(`${chapterId}:${selectedVerse}`)}
          onSeekToVerse={seekToVerse}
        />
      )}
    </ReaderShell>
  );
}
