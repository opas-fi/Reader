import {useTranslation} from 'react-i18next';
import {isHostedAudio} from '../utils/audioHosting';
export default function AudioSourceBadge({source}:{source:string}){
 const {t}=useTranslation();
 if(!source)return null;
 const hosted=isHostedAudio(source);
 return <span className={'audio-badge '+(hosted?'local':'cdn')} title={t(hosted?'settings.local_audio':'settings.cdn_audio')}>{t(hosted?'settings.local':'settings.cdn')}</span>;
}
