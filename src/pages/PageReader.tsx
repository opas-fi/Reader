import {usePageReflections} from '../hooks/usePageReflections';
import ReaderHomeLink from '../components/ReaderHomeLink';
import {useReadingPosition} from '../hooks/useReadingPosition';
import {useResettableState} from '../hooks/useResettableState';
import AudioSourceBadge from '../components/AudioSourceBadge';
import {getPreference,setPreference,readReciterPreference,readEnumPreference,readIntegerPreference} from '../utils/preferences';
import ColorPalettePicker from '../components/ColorPalettePicker';
import ReflectionControls from '../components/ReflectionControls';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {debugDiagnostic} from '../utils/debugDiagnostic';
import { loadJson,forgetJson } from '../hooks/useJsonResource';
import {loadPageContentRows} from '../utils/pageContentRows';
import { useChapters } from '../hooks/useChapters';
import type { Verse } from '../types';
import { TRANSLATION_LANGUAGES, RECITERS } from '../types';
import type {AyahAudioHandle} from '../components/AyahAudio';
import type {AyahPlaybackState} from '../utils/ayahPlayback';
import type {AyahPosition} from '../utils/ayahAudio';
import {emptyAyahPosition} from '../utils/ayahAudio';
import {ReflectionVerseActions} from '../components/VerseActions';
import VerseReflection from '../components/VerseReflection';
import {
  pageStarts,
  juzStarts,
  pageForVerse,
  juzForVerse,
  pagePositions,
  pageAnchor,
} from '../utils/pageNavigation';
import '../page-reader.css';
import ReadingModeSwitch from '../components/ReadingModeSwitch';
import {
  activeReadingElement,
  readingScrollDelta,
} from '../utils/readingScroll';
import { fallbackWordData } from '../utils/fallbackWordData';
import type { ChapterWords, QuranWord } from '../hooks/useWords';
import {
  ReaderShell,
  ReaderHeader,
  ReaderFooter,
} from '../components/ReaderLayout';
import SettingsPopover from '../components/SettingsPopover';
import SelectField from '../components/SelectField';
import PageAudio from '../components/PageAudio';

interface PageVerse extends Verse {
  surah: number;
  translated: string;
  words: QuranWord[];
}
export default function PageReader() {
  const { number } = useParams();
  const page = Number(number);
  const valid = Number.isInteger(page) && page >= 1 && page <= 604;
  const navigate = useNavigate();
  const {search}=useLocation();
  const anchor=pageAnchor(page,search);
  const anchorKey=anchor?anchor.surah+':'+anchor.verse:null;
  const { t, i18n } = useTranslation();
  const [retry, setRetry] = useState(0);
  const { chapters, error: chapterError } = useChapters(retry);
  const [mode, setMode] = useState(()=>readEnumPreference('pageDisplayMode',['arabic','translation'] as const,'arabic'));
  const [reflectionLang, setReflectionLang] = useState('none');
  const readingContext=page+'/'+mode+'/'+search;
  const [playback,setPlayback]=useResettableState<AyahPosition>(readingContext,emptyAyahPosition);
  const player=useRef<AyahAudioHandle>(null),followedVerse=useRef<string|null>(null);
  const [reciterId,setReciterId]=useState(readReciterPreference);
  const [selectedVerse,setSelectedVerse]=useResettableState<string|null>(readingContext,null);
  const [audioSource,setAudioSource]=useState('');
  const [transport,setTransport]=useState<Pick<AyahPlaybackState,'playing'|'targetVerse'>>({playing:false,targetVerse:null});
  const [reflectionVerse,setReflectionVerse]=useResettableState<{key:string;arabic:string}|null>(readingContext+'/'+reflectionLang,null);

  const [lang, setLang] = useState(()=>readEnumPreference('pageTranslation',TRANSLATION_LANGUAGES.map(language=>language.code),'fi'));

  const detailLanguage=reflectionLang==='en'||(reflectionLang==='none'&&getPreference('reflectionPreferredLang')==='en')?'en':'fi';
  const {reflections:pageReflections,loading:reflectionsLoading,error:reflectionsError,retry:retryReflections}=usePageReflections(page,reflectionLang);
  const [pageFontLevel,setPageFontLevel]=useState(()=>readIntegerPreference('pageFontLevel',0,6,0));
  const size=1+pageFontLevel/10;
  useEffect(()=>{setPreference('pageDisplayMode',mode);},[mode]);
  useEffect(()=>{setPreference('pageTranslation',lang);},[lang]);
  useEffect(()=>{setPreference('pageFontLevel',String(pageFontLevel));},[pageFontLevel]);
  const paperRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useResettableState(readingContext,String(page));
  const [result, setResult] = useState<{
    key: string;
    verses: PageVerse[];
    error: boolean;
  } | null>(null);
  const key = `${page}/${mode}/${lang}`;
  useEffect(() => {
    if (paperRef.current) paperRef.current.scrollTop = 0;
  }, [page, mode]);
  useEffect(() => {
    if (!valid) return;
    let cancelled = false;
    const positions = pagePositions(page);
    const surahs = [...new Set(positions.map((p) => p.surah))];
    Promise.all(
      surahs.map(async (surah) => {
        const required = positions.filter(p=>p.surah===surah);
        const numbers = required.map(p=>p.verse);
        const verseUrl = `/data/verses/${surah}.json`;
        const verses = await loadPageContentRows<Verse>(verseUrl,numbers);
        const words = await loadJson<ChapterWords>(
          `/data/words/${surah}.json`,
        ).catch(() => ({}) as ChapterWords);
        const translation =
          mode === 'translation' && lang !== 'en'
            ? await loadPageContentRows<{ number: number; text: string }>(
                `/data/translations/${lang}/${surah}.json`,
                numbers,
              )
            : null;
        return required
          .map((p) => {
            const verse = verses.get(p.verse)!;
            const translated = translation
              ? translation.get(p.verse)!.text
              : verse.translation;
            if (mode === 'translation' && translated===undefined) {
              forgetJson(verseUrl);
              throw new Error('Missing translation');
            }
            return {
              ...verse,
              surah,
              translated: translated ?? '',
              words:
                words[verse.key] ?? fallbackWordData(verse.key, verse.arabic),
            };
          });
      }),
    )
      .then((groups) => {
        if (!cancelled) setResult({ key, verses: groups.flat(), error: false });
      })
      .catch((error) => {
        debugDiagnostic('page '+page,error);
        if (!cancelled) setResult({ key, verses: [], error: true });
      });
    return () => {
      cancelled = true;
    };
  }, [page, valid, key, mode, lang, retry]);
  useLayoutEffect(() => {
    const paper = paperRef.current;
    const content = contentRef.current;
    if (!paper || !content) return;
    let disposed = false;
    const fit = () => {
      if (disposed) return;
      paper.style.setProperty('--page-scale', String(size));
      if (window.innerWidth <= 768) return;
      const available =
        paper.clientHeight -
        parseFloat(getComputedStyle(paper).paddingTop) -
        parseFloat(getComputedStyle(paper).paddingBottom);
      let low = 1,
        high = Math.max(1, size);
      for (let step = 0; step < 12; step++) {
        const mid = (low + high) / 2;
        paper.style.setProperty('--page-scale', String(mid));
        if (content.scrollHeight <= available) low = mid;
        else high = mid;
      }
      paper.style.setProperty('--page-scale', String(low));
    };
    const observer = new ResizeObserver(fit);
    observer.observe(paper);
    void document.fonts?.ready.then(fit);
    fit();
    return () => {
      disposed = true;
      observer.disconnect();
    };
  }, [result, size, mode, pageReflections]);
  useEffect(() => {
    if (window.innerWidth > 768) return;
    const paper = paperRef.current;
    if (!paper) return;
    if(!playback.verse||(playback.word===null&&followedVerse.current===playback.verse))return;
    followedVerse.current=playback.verse;
    const word = activeReadingElement(paper);
    if (!word) return;
    const bounds = paper.getBoundingClientRect();
    paper.scrollTop += readingScrollDelta(
      word.getBoundingClientRect(),
      bounds.top,
      bounds.bottom,
    );
  }, [playback.verse, playback.word]);
  const readingKey=selectedVerse??playback.verse??anchorKey;
  const readingPosition=valid&&readingKey?pagePositions(page).find(p=>p.surah+':'+p.verse===readingKey):undefined;
  const modePosition=readingPosition??pageStarts[valid?page-1:0];
  useReadingPosition({owner:readingContext,mode:'page',chapter:modePosition.surah,verse:modePosition.verse,ready:valid&&result?.key===key&&!result.error&&!chapterError,playing:transport.playing,scrollRef:paperRef});
  const contentReady=result?.key===key&&!result.error&&!chapterError;
  useLayoutEffect(()=>{
    const paper=paperRef.current;
    if(!paper||!contentReady||!anchorKey)return;
    const target=paper.querySelector<HTMLElement>('[data-verse="'+anchorKey+'"]');
    if(target){const bounds=paper.getBoundingClientRect();paper.scrollTop+=readingScrollDelta(target.getBoundingClientRect(),bounds.top,bounds.bottom);}
  },[anchorKey,contentReady,key,search]);
  if (!valid) return <Navigate to="/page/1" replace />;
  const start = pageStarts[page - 1];
  const juz = juzForVerse(start);
  const ready = result?.key === key;
  const error = (ready && result.error) || chapterError;
  const groups = ready ? [...new Set(result.verses.map((v) => v.surah))] : [];
  const selected=ready&&selectedVerse?result.verses.find(v=>v.key===selectedVerse):null;
  const go = (next: number) => {
    if (Number.isInteger(next) && next >= 1 && next <= 604)
      navigate(`/page/${next}`);
  };
  return (
    <ReaderShell className="page-reader reader-viewport">
      <ReaderHeader
        role="navigation"
        className="page-reader-navigation"
        aria-label={t('page_reader.navigation')}
      >
        <div className="page-reader-chapter-controls">
        <ReaderHomeLink className="page-home-link"/>
        <select
          className="page-surah-select"
          aria-label={t('nav.chapters')}
          value={start.surah}
          onChange={(e) =>
            go(pageForVerse({ surah: Number(e.target.value), verse: 1 }))
          }
        >
          {chapters.map((c) => (
            <option key={c.id} value={c.id}>
              {c.id}. {i18n.language === 'ar' ? c.nameArabic : c.nameSimple}
            </option>
          ))}
        </select>
        </div>
        <div className="page-reader-pagination">
          <button
            onClick={() => go(page - 1)}
            disabled={page === 1}
            aria-label={t('page_reader.previous')}
          >
            ‹
          </button>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              go(Number(input));
            }}
          >
            <label>
              {t('chapter.page')}
              <input
                aria-label={t('page_reader.go')}
                type="number"
                min="1"
                max="604"
                step="1"
                required
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onBlur={() => go(Number(input))}
              />
            </label>
            <span>/ 604</span>
            <button type="submit">{t('page_reader.go')}</button>
          </form>
          <button
            onClick={() => go(page + 1)}
            disabled={page === 604}
            aria-label={t('page_reader.next')}
          >
            ›
          </button>
        </div>
        <span>
          {t('page_reader.juz')} {juz}
        </span>
      </ReaderHeader>
      <article
        ref={paperRef}
        tabIndex={0}
        className={`mushaf-paper ${mode}`}
        aria-label={`${t('chapter.page')} ${page}`}
        aria-busy={!ready && !error}
        style={{ '--page-scale': size } as React.CSSProperties}
      >
        <div ref={contentRef} className="mushaf-content">
          {!ready && !error && (
            <p className="state-msg" role="status">
              {t('common.loading')}
            </p>
          )}
          {error && (
            <div className="state-msg" role="alert">
              <button onClick={() => setRetry((v) => v + 1)}>
                {t('page_reader.retry')}
              </button>
            </div>
          )}
          {ready &&
            !error &&
            groups.map((surah) => {
              const ch = chapters.find((c) => c.id === surah);
              const verses = result.verses.filter((v) => v.surah === surah);
              return (
                <section key={surah}>
                  <h1 className="mushaf-surah" dir="auto">
                    {mode === 'arabic' ? ch?.nameArabic : ch?.nameSimple}
                  </h1>
                  {verses[0].number === 1 && surah !== 1 && surah !== 9 && (
                    <p className="mushaf-basmala" lang="ar" dir="rtl">
                      بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                    </p>
                  )}
                  <p
                    className="mushaf-verses"
                    dir={mode === 'arabic' ? 'rtl' : 'ltr'}
                    lang={mode === 'arabic' ? 'ar' : lang==='fi-legacy'?'fi':lang}
                  >
                    {verses.map((v) => (
                      <span
                        key={v.key}
                        data-verse={v.key}
                        className={[playback.verse===v.key?'page-verse-active':'',selectedVerse===v.key?'page-verse-selected':''].filter(Boolean).join(' ')}
                      >
                        {mode === 'arabic'
                          ? v.words.map((word) => (
                              <span
                                key={word.pos}
                                data-word-position={word.pos}
                                className={
                                  playback.verse === v.key &&
                                  playback.words.includes(word.pos)
                                    ? 'arabic-word word-active'
                                    : 'arabic-word'
                                }
                              >
                                {word.ar}{' '}
                              </span>
                            ))
                          : v.translated}{' '}
                        <button lang={i18n.language} className="mushaf-verse-number" aria-pressed={selectedVerse===v.key} aria-label={t('verse.actions',{verse:v.key})} onClick={()=>setSelectedVerse(v.key)}>
                          {mode === 'arabic'
                            ? `﴿${v.number.toLocaleString('ar')}﴾`
                            : `(${v.number})`}
                        </button>{' '}
                      </span>
                    ))}
                  </p>
                  {reflectionLang==='none'&&reflectionVerse&&reflectionVerse.key.startsWith(surah+':')&&<VerseReflection key={reflectionVerse.key} verseKey={reflectionVerse.key} initialLanguage={detailLanguage} onClose={()=>{setReflectionVerse(null);document.querySelector<HTMLButtonElement>('[data-verse="'+reflectionVerse.key+'"] button')?.focus();}}/>}
                </section>
              );
            })}
          {reflectionLang!=='none'&&ready&&!error&&reflectionsLoading&&<p className="state-msg" role="status">{t('settings.reflections_loading')}</p>}
          {reflectionLang!=='none'&&ready&&!error&&reflectionsError&&<div className="state-msg" role="alert"><p>{t('settings.reflections_load_error')}</p><button aria-label={t('settings.reflections')+' · '+t('page_reader.retry')} onClick={retryReflections}>{t('page_reader.retry')}</button></div>}
          {reflectionLang !== 'none' && ready && result.verses.some(v=>pageReflections[v.key]) && (
            <aside
              className="page-reflections"
              aria-label={t('settings.reflections')}
            >
              {result.verses
                .filter((v) => pageReflections[v.key])
                .map((v) => (
                  <p key={v.key} lang={reflectionLang}>
                    <strong>{v.key}</strong> {pageReflections[v.key]}
                  </p>
                ))}
            </aside>
          )}
        </div>
      </article>

      <ReaderFooter className="page-reader-bottom">
      {selected&&<div className="page-verse-actions" role="region" aria-label={t('verse.actions',{verse:selected.key})}><span>{selected.key}</span><button onClick={()=>setSelectedVerse(null)} aria-label={t('common.close')}>×</button><ReflectionVerseActions playing={transport.playing&&transport.targetVerse===selected.key} reflectionExpanded={reflectionVerse?.key===selected.key} showReflection={reflectionLang==='none'} reflectionLanguage={detailLanguage} verseKey={selected.key} arabic={selected.arabic} translation={mode==='translation'?selected.translated:''} onPlay={()=>player.current?.toggle(selected.key,true)} onReflection={()=>{setReflectionVerse(current=>current?.key===selected.key?null:{key:selected.key,arabic:selected.arabic});}}/></div>}
        <PageAudio ref={player} key={page} page={page} reciterId={reciterId} onPosition={setPlayback} onState={state=>{setAudioSource(state.source);setTransport(state);}} />
        <div
          className="page-reader-modes"
          role="group"
          aria-label={t('page_reader.display')}
        >
          <button
            aria-pressed={mode === 'arabic'}
            onClick={() => setMode('arabic')}
          >
            {t('page_reader.arabic')}
          </button>
          <button
            aria-pressed={mode === 'translation'}
            onClick={() => setMode('translation')}
          >
            {t('chapter.translation')}
          </button>
        </div>
        <div className="desktop-reading-mode">
          <ReadingModeSwitch
            mode="page"
            surah={modePosition.surah}
            verse={modePosition.verse}
          />
        </div>
        <SettingsPopover>
<ColorPalettePicker/>
          <div className="mobile-reading-mode">
            <ReadingModeSwitch
              mode="page"
              surah={modePosition.surah}
              verse={modePosition.verse}
            />
          </div>
          <SelectField
            label={t('nav.chapters')}
            value={start.surah}
            onChange={(e) =>
              go(pageForVerse({ surah: Number(e.target.value), verse: 1 }))
            }
          >
            {chapters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.id}. {c.nameSimple}
              </option>
            ))}
          </SelectField>
          <SelectField
            label={t('page_reader.juz')}
            value={juz}
            onChange={(e) =>
              go(pageForVerse(juzStarts[Number(e.target.value) - 1]))
            }
          >
            {juzStarts.map((j) => (
              <option key={j.juz} value={j.juz}>
                {j.juz}
              </option>
            ))}
          </SelectField>
          <SelectField
            label={t('chapter.translation')}
            value={lang}
            onChange={(e) => setLang(e.target.value)}
          >
            {TRANSLATION_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </SelectField>
          <SelectField label={t('settings.reciter')} value={reciterId} onChange={e=>{const id=Number(e.target.value);setReciterId(id);setPreference('reciterId',String(id));}}>{RECITERS.map(r=><option value={r.id} key={r.id}>{r.name}</option>)}</SelectField>
          <AudioSourceBadge source={audioSource}/>
          <details className="audio-source-debug"><summary>{t('audio.source')}</summary><span>{audioSource}</span></details>
          <ReflectionControls
            value={reflectionLang}
            onChange={setReflectionLang}
          />
          <div className="page-reader-font">
            <button
              onClick={() => setPageFontLevel(level=>Math.max(0,level-1))}
              disabled={size <= 1}
              aria-label={t('page_reader.smaller')}
            >
              A−
            </button>
            <button
              onClick={() => setPageFontLevel(level=>Math.min(6,level+1))}
              disabled={size >= 1.6}
              aria-label={t('page_reader.larger')}
            >
              A+
            </button>
          </div>
        </SettingsPopover>
      </ReaderFooter>
    </ReaderShell>
  );
}

