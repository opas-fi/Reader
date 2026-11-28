import {getPreference,setPreference} from '../utils/preferences';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import ar from './ar.json';
import fi from './fi.json';

export interface SupportedLanguage {
  code: string;
  label: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'ar', label: 'العربية', dir: 'rtl' },
  { code: 'fi', label: 'Suomi', dir: 'ltr' },
];

export type LangCode = string; // open type — new languages just need a JSON file + entry above

const languageFor=(code:string|null)=>SUPPORTED_LANGUAGES.find(language=>language.code===code)??SUPPORTED_LANGUAGES[2];
const savedLanguage=languageFor(getPreference('lang'));

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ar: { translation: ar },
    fi: { translation: fi },
  },
  lng: savedLanguage.code,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export function setLanguage(code: LangCode) {
  const language=languageFor(code);
  i18n.changeLanguage(language.code);
  setPreference('lang', language.code);
  document.documentElement.setAttribute('dir', language.dir);
  document.documentElement.setAttribute('lang', language.code);
}

// Apply saved direction on load
document.documentElement.setAttribute('dir', savedLanguage.dir);
document.documentElement.setAttribute('lang', savedLanguage.code);

export default i18n;
