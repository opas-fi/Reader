import {useTranslation} from 'react-i18next';
import {useColorPalette} from '../hooks/useColorPalette';
import type {ColorPalette} from '../hooks/useColorPalette';

export default function ColorPalettePicker(){
 const {t}=useTranslation(),[palette,setPalette]=useColorPalette();
 return <label className="color-palette-picker">
  <span>{t('settings.color_palette')}</span>
  <select value={palette} onChange={event=>setPalette(event.target.value as ColorPalette)}>
   <option value="current">{t('settings.palette_current')}</option>
   <option value="legacy">{t('settings.palette_legacy')}</option>
  </select>
 </label>;
}
