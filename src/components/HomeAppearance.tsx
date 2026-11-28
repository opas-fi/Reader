import {useEffect,useRef} from 'react';
import {useTranslation} from 'react-i18next';
import ColorPalettePicker from './ColorPalettePicker';
import ReaderIcon from './ReaderIcon';
interface Props{theme:'system'|'light'|'dark';onThemeChange:(theme:Props['theme'])=>void}
/** Home-only native disclosure: one appearance source, explicit System recovery. */
export default function HomeAppearance({theme,onThemeChange}:Props){
 const {t}=useTranslation(),details=useRef<HTMLDetailsElement>(null);
 useEffect(()=>{const root=details.current!;const outside=(event:PointerEvent)=>{if(!root.contains(event.target as Node))root.open=false;};document.addEventListener('pointerdown',outside);return()=>document.removeEventListener('pointerdown',outside);},[]);
 return <details className="home-appearance" ref={details} onKeyDown={event=>{if(event.key==='Escape'){event.preventDefault();event.currentTarget.open=false;event.currentTarget.querySelector('summary')!.focus();}}}>
  <summary aria-label={t('settings.appearance')}><ReaderIcon name="view"/><span>{t('settings.appearance')}</span></summary>
  <div className="home-appearance-panel">
   <label><span>{t('settings.theme')}</span><select value={theme} onChange={event=>onThemeChange(event.target.value as Props['theme'])}><option value="system">{t('settings.system')}</option><option value="light">{t('settings.light_mode')}</option><option value="dark">{t('settings.dark_mode')}</option></select></label>
   <ColorPalettePicker/>
  </div>
 </details>;
}
