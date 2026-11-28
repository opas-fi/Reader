import ColorPalettePicker from './ColorPalettePicker';
import { useTranslation } from 'react-i18next';
import BackgroundPicker from './BackgroundPicker';
interface Props {
  fontLevel: number;
  showArabic: boolean;
  showTrans: boolean;
  isDark: boolean;
  bgPreset: string;
  onFont: (delta: number) => void;
  onArabic: (value: boolean) => void;
  onTranslation: (value: boolean) => void;
  onBackground: (id: string) => void;
}
export default function ReaderPreferences(props: Props) {
  const { t } = useTranslation();
  return (
    <div className="reader-settings-content">
<ColorPalettePicker/>
      <div className="reader-settings-controls">
        <button
          aria-label={t('page_reader.smaller')}
          className="reader-ctrl-btn"
          onClick={() => props.onFont(-1)}
          disabled={props.fontLevel <= -2}
        >
          A−
        </button>
        <button
          aria-label={t('page_reader.larger')}
          className="reader-ctrl-btn"
          onClick={() => props.onFont(1)}
          disabled={props.fontLevel >= 3}
        >
          A+
        </button>
        <button
          className={`reader-ctrl-btn${props.showArabic ? ' active' : ''}`}
          aria-label={t(
            props.showArabic ? 'settings.hide_arabic' : 'settings.show_arabic',
          )}
          title={t(
            props.showArabic ? 'settings.hide_arabic' : 'settings.show_arabic',
          )}
          onClick={() => props.onArabic(!props.showArabic)}
        >
          ع
        </button>
        <button
          className={`reader-ctrl-btn${props.showTrans ? ' active' : ''}`}
          aria-label={t(
            props.showTrans
              ? 'settings.hide_translation'
              : 'settings.show_translation',
          )}
          title={t(
            props.showTrans
              ? 'settings.hide_translation'
              : 'settings.show_translation',
          )}
          onClick={() => props.onTranslation(!props.showTrans)}
        >
          T
        </button>
      </div>
      <div className="reader-settings-section">
        <span>{t('settings.bg_color')}</span>
        <BackgroundPicker
          value={props.bgPreset}
          isDark={props.isDark}
          onChange={props.onBackground}
        />
      </div>
    </div>
  );
}
