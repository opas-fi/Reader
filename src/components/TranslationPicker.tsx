import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { TranslationEntry } from '../types';

interface Props {
  languages: TranslationEntry[];
  active: string[];
  onChange: (active: string[]) => void;
  /** Hide the outer label (used when inside a panel that already has a label) */
  compact?: boolean;
}

export default function TranslationPicker({
  languages,
  active,
  onChange,
  compact,
}: Props) {
  const { t } = useTranslation();
  const primaryId = useId(),
    secondaryId = useId();
  const primary = active[0] ?? languages[0].code;
  const secondary = active[1] ?? '';
  const showSecondary = active.length > 1;

  const setPrimary = (code: string) => {
    onChange(secondary ? [code, secondary === code ? primary : secondary] : [code]);
  };
  const toggleSecondary = (checked: boolean) => {
    if (!checked) {
      onChange([primary]);
      return;
    }
    const fallback = languages.find((l) => l.code !== primary)?.code ?? '';
    onChange(fallback ? [primary, fallback] : [primary]);
  };
  const setSecondary = (code: string) => {
    if (!code) {
      onChange([primary]);
      return;
    }
    onChange([primary, code]);
  };
  const secondaryOptions = languages.filter((l) => l.code !== primary);

  return (
    <div className={`translation-picker${compact ? ' compact' : ''}`}>
      {!compact && (
        <label htmlFor={primaryId} className="setting-label">
          {t('chapter.translation')}
        </label>
      )}
      <div className="translation-controls">
        <select
          id={primaryId}
          data-translation="primary"
          aria-label={t('chapter.translation')}
          className="styled-select"
          value={primary}
          onChange={(e) => setPrimary(e.target.value)}
        >
          {languages.map((l) => (
            <option key={l.code} value={l.code}>
              {l.label}
            </option>
          ))}
        </select>
        <label className="secondary-toggle">
          <input
            type="checkbox"
            checked={showSecondary}
            onChange={(e) => toggleSecondary(e.target.checked)}
          />
          <span>{t('chapter.add_translation')}</span>
        </label>
        {showSecondary && (
          <select
            id={secondaryId}
            data-translation="secondary"
            aria-label={t('chapter.add_translation')}
            className="styled-select"
            value={secondary}
            onChange={(e) => setSecondary(e.target.value)}
          >
            <option value="">— {t('chapter.none')} —</option>
            {secondaryOptions.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
}
