import { useTranslation } from 'react-i18next';
import { setLanguage, SUPPORTED_LANGUAGES } from '../i18n';

export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  return (
    <div className="lang-switcher">
      <label htmlFor="ui-lang-select" className="sr-only">
        {t('lang.select')}
      </label>
      <select
        id="ui-lang-select"
        className="styled-select"
        value={i18n.language}
        onChange={(e) => setLanguage(e.target.value)}
        aria-label={t('lang.select')}
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.label}
          </option>
        ))}
      </select>
    </div>
  );
}
