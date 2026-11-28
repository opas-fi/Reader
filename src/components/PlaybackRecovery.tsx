import {useTranslation} from 'react-i18next';

/** Neutral reader feedback only. Technical diagnostics stay in debug Console. */
export default function PlaybackRecovery({verse,onRetry}:{verse:string;onRetry:()=>void}){
 const {t}=useTranslation();
 return <div className="playback-recovery" role="alert" dir="auto">
  <p>{t('audio.playback_unavailable',{verse})}</p>
  <button onClick={onRetry}>{t('page_reader.retry')}</button>
 </div>;
}
