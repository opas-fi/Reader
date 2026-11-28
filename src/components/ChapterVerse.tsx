import {memo} from 'react';
import type {RefObject} from 'react';
import {useTranslation} from 'react-i18next';
import type {Verse} from '../types';
import {TRANSLATION_LANGUAGES} from '../types';
import type {QuranWord} from '../hooks/useWords';
import {fallbackWordData} from '../utils/fallbackWordData';
import VerseActions from './VerseActions';
import CopyButton from './CopyButton';
import VerseReflection from './VerseReflection';

interface Props {
  verse: Verse;
  words?: QuranWord[];
  active: boolean;
  activeWords: number[];
  playing: boolean;
  showArabic: boolean;
  showTrans: boolean;
  firstCode: string;
  firstText: string;
  secondCode?: string;
  secondText: string;
  reflection?: string;
  reflectionAvailable: boolean;
  showReflectionAction: boolean;
  reflectionExpanded: boolean;
  reflectionLanguage: string;
  activeRef: RefObject<HTMLLIElement | null>;
  onPlay: (verse: Verse) => void;
  onReflection: (verse: Verse) => void;
}

/** Only the old/new active cards update on word ticks; inactive Surah text stays mounted. */
const ChapterVerse = memo(function ChapterVerse({
  verse, words, active, activeWords, playing, showArabic, showTrans,
  firstCode, firstText, secondCode, secondText, reflection, reflectionAvailable,
  showReflectionAction, reflectionExpanded, reflectionLanguage, activeRef,
  onPlay, onReflection,
}: Props) {
  const {t} = useTranslation();
  const displayWords = words ?? fallbackWordData(verse.key, verse.arabic);
  const translations = secondCode
    ? [[firstCode, firstText], [secondCode, secondText]]
    : [[firstCode, firstText]];
  const translationCopy = showTrans
    ? translations.map(([, text]) => text).filter(Boolean).join('\n')
    : '';

  return (
    <li id={`v${verse.number}`}
      ref={active ? el => { activeRef.current = el; } : undefined}
      className={`verse-item${active ? ' verse-active' : ''}${!showTrans ? ' no-trans' : ''}${!showArabic ? ' no-arabic' : ''}`}
      aria-current={active ? 'true' : undefined}>
      <span className="verse-number" aria-label={t('chapter.verse_number', {number: verse.number})}>
        {verse.number}
      </span>
      {showArabic && (
        <p className="verse-arabic" dir="rtl" lang="ar">
          {displayWords.map(word => (
            <span key={word.pos} data-word-position={word.pos}
              className={`arabic-word${active && activeWords.includes(word.pos) ? ' word-active' : ''}`}>
              {word.ar}{' '}
            </span>
          ))}
        </p>
      )}
      {showTrans && (
        <div className="verse-trans-col">
          {translations.map(([code, text]) => {
            if (!text) return null;
            const label = TRANSLATION_LANGUAGES.find(entry => entry.code === code)?.label;
            return (
              <p key={code} className={`verse-translation${secondCode ? ' multi' : ''}`}
                dir="ltr" lang={code === 'fi-legacy' ? 'fi' : code} title={label}>
                {secondCode && <span className="trans-lang-tag">{label ?? code}</span>}
                {text}
              </p>
            );
          })}
        </div>
      )}
      <VerseActions showReflection={showReflectionAction} reflectionExpanded={reflectionExpanded}
        reflectionAvailable={reflectionAvailable} verseKey={verse.key} arabic={verse.arabic}
        translation={translationCopy} playing={playing}
        onPlay={() => onPlay(verse)} onReflection={() => onReflection(verse)}/>
      {showReflectionAction && reflectionExpanded && (
        <VerseReflection verseKey={verse.key} initialLanguage={reflectionLanguage}
          visibleTranslations={showTrans ? translations.filter(([, text]) => text).map(([code]) => code) : []}
          onClose={() => onReflection(verse)}/>
      )}
      {reflection && (
        <div className="verse-reflection-row">
          <span className="verse-reflection-icon">💬</span>
          <p className="verse-reflection-text" lang={reflectionLanguage}>{reflection}</p>
          <CopyButton className="copy-reflection" text={reflection} label={t('chapter.copy_reflection')}/>
        </div>
      )}
    </li>
  );
});
export default ChapterVerse;
