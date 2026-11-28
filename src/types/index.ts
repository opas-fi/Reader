export interface Chapter {
  id: number;
  nameSimple: string;
  nameArabic: string;
  nameComplex: string;
  translatedName: string;
  versesCount: number;
  revelationPlace: 'makkah' | 'madinah';
  pages: [number, number];
}

export interface Verse {
  id: number;
  number: number;
  key: string;
  arabic: string;
  translation: string;
}

export type WordSegment = [number, number, number];

export interface VerseTiming {
  from: number;
  to: number;
  words: WordSegment[];
}

export type ChapterTimings = Record<string, VerseTiming>;

export type TranslationLang = string;

export interface TranslationEntry {
  code: TranslationLang;
  label: string;
  resourceId: number;
  author: string;
}

export const TRANSLATION_LANGUAGES: TranslationEntry[] = [
  // ── Primary translations ──────────────────────────────────────────────────
  // Finnish Holy-V5 (default) — imported from local file, marked experimental
  {
    code: 'fi',
    label: 'Suomi (experimental)',
    resourceId: 0,
    author: 'Holy-V5',
  },
  // Legacy Finnish (alquran.cloud — older, less polished)
  {
    code: 'fi-legacy',
    label: 'Suomi (Legacy)',
    resourceId: 30,
    author: 'alquran.cloud',
  },
  // English
  {
    code: 'en',
    label: 'English — Sahih International',
    resourceId: 131,
    author: 'Sahih International',
  },
  // ── Add more languages here ───────────────────────────────────────────────
  // To add: run `node scripts/download-translation.js --lang <code> --identifier <cloud-id>`
  // then add an entry here. The dropdown updates automatically.
  // { code: 'tr', label: 'Türkçe — Diyanet',               resourceId: 77,  author: 'Diyanet İşleri' },
  // { code: 'de', label: 'Deutsch — Bubenheim',             resourceId: 27,  author: 'Frank Bubenheim' },
  // { code: 'fr', label: 'Français — Hamidullah',           resourceId: 31,  author: 'Muhammad Hamidullah' },
  // { code: 'id', label: 'Bahasa Indonesia — Kemenag',      resourceId: 33,  author: 'Kemenag' },
  // { code: 'ru', label: 'Русский — Кулиев',                resourceId: 45,  author: 'Elmir Kuliev' },
];

/** A reciter available in the app */
export interface ReciterEntry {
  id: number;
  name: string;
  style: string;
  /** CDN slug used to build audio URLs */
  slug: string;
  /** Base CDN URL, e.g. https://download.quranicaudio.com/qdc/mishari_al_afasy/murattal/ */
  cdnBase: string;
  /** Local audio path prefix if surahs were downloaded, e.g. /audio/mishari_al_afasy/ */
  localBase?: string;
}

/** All reciters available in the UI.
 *  Add a new reciter: download audio with download-audio-range.js, then add an entry here.
 */
export const RECITERS: ReciterEntry[] = [
  {
    id: 7,
    name: 'Mishary Rashid Alafasy',
    style: 'Murattal',
    slug: 'mishari_al_afasy',
    cdnBase: 'https://download.quranicaudio.com/qdc/mishari_al_afasy/murattal/',
    localBase: '/audio/mishari_al_afasy/',
  },
  {
    id: 3,
    name: 'Abdur-Rahman Al-Sudais',
    style: 'Murattal',
    slug: 'abdurrahmaan_as_sudais',
    cdnBase:
      'https://download.quranicaudio.com/qdc/abdurrahmaan_as_sudais/murattal/',
    localBase: '/audio/abdurrahmaan_as_sudais/',
  },
  // Add more reciters here after downloading their audio and timings.
  // { id: 2, name: 'AbdulBaset AbdulSamad', style: 'Murattal', slug: 'abdul_baset',
  //   cdnBase: 'https://download.quranicaudio.com/qdc/abdul_baset/murattal/' },
];

/** Legacy CDN pattern fallback only; real recording/local availability is resolved from manifests. */
export function getExternalAudioUrl(
  reciter: ReciterEntry,
  chapterId: number,
): string {
  return reciter.cdnBase + chapterId + '.mp3';
}
