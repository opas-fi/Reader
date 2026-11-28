import {useRef} from 'react';
import type {ReactNode} from 'react';
import {useTranslation} from 'react-i18next';
import {useModalDialog} from '../hooks/useModalDialog';
import {SUPPORTED_LANGUAGES,setLanguage} from '../i18n';
import {TRANSLATION_LANGUAGES,RECITERS} from '../types';
import TranslationPicker from './TranslationPicker';
import ReflectionControls from './ReflectionControls';
import ReadingModeSwitch from './ReadingModeSwitch';
import AudioSourceBadge from './AudioSourceBadge';
interface Props {
 chapterId:number;selectedVerse:number;activeTranslations:string[];
 onTranslations:(codes:string[])=>void;
 reflectionLang:string;hasAnyReflections:boolean;onReflection:(language:string)=>void;
 reciterId:number;onReciter:(id:number)=>void;
 actualAudioSource:string;assignedSource:string;preferences:ReactNode;
 isDark:boolean;onToggleTheme?:()=>void;onClose:()=>void;
}
/** A controlled sheet: preference persistence and playback remain owned by the reader. */
export default function ChapterSettingsSheet({chapterId,selectedVerse,activeTranslations,onTranslations,reflectionLang,hasAnyReflections,onReflection,reciterId,onReciter,actualAudioSource,assignedSource,preferences,isDark,onToggleTheme,onClose}:Props){
 const {t,i18n}=useTranslation();
 const sheetRef=useRef<HTMLDivElement>(null);
 useModalDialog(sheetRef,true,onClose);
 return (
  <>
    <div
      className="mobile-sheet-overlay"
      onClick={() => onClose()}
      aria-hidden="true"
    />
    <div
      ref={sheetRef}
      className="mobile-sheet"
      role="dialog"
      aria-modal="true"
      tabIndex={-1}
      aria-label={t('settings.label')}
    >
      <button
        className="mobile-sheet-close"
        onClick={() => onClose()}
        aria-label={t('common.close')}
      >
        ✕
      </button>
      <div className="mobile-sheet-handle" />
      <div className="mobile-sheet-row">
        <span className="mobile-sheet-label">
          {t('page_reader.reading_mode')}
        </span>
        <ReadingModeSwitch
          mode="chapter"
          surah={chapterId}
          verse={selectedVerse}
        />
      </div>
      <div className="mobile-sheet-row">
        <span className="mobile-sheet-label">
          {t('chapter.translation')}
        </span>
        <TranslationPicker
          compact
          languages={TRANSLATION_LANGUAGES}
          active={activeTranslations}
          onChange={onTranslations}
        />
      </div>
      {/* Reflection selection remains available when this chapter has no data. */}
      {
        <div className="mobile-sheet-row">
          <span className="mobile-sheet-label">
            💬 {t('settings.reflections')}
          </span>
          {!hasAnyReflections && <p>{t('settings.no_reflection')}</p>}
          <ReflectionControls
            value={reflectionLang}
            onChange={onReflection}
          />
        </div>
      }
      <div className="mobile-sheet-row">
        <span className="mobile-sheet-label">
          {t('settings.reciter')}
        </span>
        <select
          aria-label={t('settings.reciter')}
          className="styled-select"
          value={reciterId}
          onChange={(e) => {
            const v = Number(e.target.value);
            onReciter(v);
            onClose();
          }}
        >
          {RECITERS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </div>
      <AudioSourceBadge source={actualAudioSource}/>
      <details className="audio-source-debug"><summary>{t('audio.source')}</summary><span>{assignedSource}</span></details>
      <div className="mobile-sheet-row mobile-sheet-view">
        <span className="mobile-sheet-label">
          {t('settings.view_settings')}
        </span>
        {preferences}
      </div>
      <div className="mobile-sheet-row">
        <span className="mobile-sheet-label">{t('lang.select')}</span>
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
      <div className="mobile-sheet-row mobile-sheet-theme">
        <span className="mobile-sheet-label">
          {isDark
            ? t('settings.light_mode')
            : t('settings.dark_mode')}
        </span>
        <button
          className="reader-ctrl-btn"
          aria-label={isDark?t('settings.light_mode'):t('settings.dark_mode')}
          onClick={() => {
            onToggleTheme?.();
            onClose();
          }}
        >
          {isDark
            ? '☀ ' + t('settings.light_mode')
            : '🌙 ' + t('settings.dark_mode')}
        </button>
      </div>
    </div>
  </>
 );
}
