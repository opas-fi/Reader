import {getPreference,setPreference} from '../utils/preferences';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import './ReflectionControls.css';

export default function ReflectionControls({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const { t } = useTranslation();
  const [preferred, setPreferred] = useState(() =>
    value === 'fi' || value === 'en'
      ? value
      : getPreference('reflectionPreferredLang') === 'en'
        ? 'en'
        : 'fi',
  );
  const enabled = value === 'fi' || value === 'en';
  const language = enabled ? value : preferred;
  return (
    <div className="reflection-controls">
      <label className="reflection-toggle">
        <input
          type="checkbox"
          role="switch"
          checked={enabled}
          onChange={(event) =>
            onChange(event.target.checked ? language : 'none')
          }
        />
        <span>{t('settings.reflections_enabled')}</span>
      </label>
      {enabled && (
        <label className="reflection-language">
          <span>{t('settings.reflection_language')}</span>
          <select
            className="styled-select"
            value={language}
            onChange={(event) => {
              const next = event.target.value;
              setPreferred(next);
              setPreference('reflectionPreferredLang', next);
              onChange(next);
            }}
          >
            <option value="fi">Suomi</option>
            <option value="en">English</option>
          </select>
        </label>
      )}
    </div>
  );
}
