import { useTranslation } from 'react-i18next';
import { BG_PRESETS } from '../utils/bgColor';
export default function BackgroundPicker({
  value,
  isDark,
  onChange,
}: {
  value: string;
  isDark: boolean;
  onChange: (id: string) => void;
}) {
  const { t } = useTranslation();
  return (
    <div
      className="background-picker"
      role="group"
      aria-label={t('settings.bg_color')}
    >
      {BG_PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          className="background-option"
          aria-pressed={value === preset.id}
          onClick={() => onChange(preset.id)}
        >
          <span
            className={'background-preview bg-swatch-' + preset.id}
            aria-hidden="true"
          >
            {value === preset.id ? '✓' : 'Aa'}
          </span>
          <span>{t('settings.bg_' + preset.id)}</span>
        </button>
      ))}
      {isDark && (
        <p className="background-note">{t('settings.bg_dark_note')}</p>
      )}
    </div>
  );
}
