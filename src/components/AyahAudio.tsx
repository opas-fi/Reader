import {forwardRef,useImperativeHandle} from 'react';
import {useTranslation} from 'react-i18next';
import type {AyahPlaybackState} from '../utils/ayahPlayback';
import type {AyahPosition} from '../utils/ayahAudio';
import {useAyahController} from '../hooks/useAyahController';
import type {AyahAudioHandle} from '../hooks/useAyahController';
import VolumeControl from './VolumeControl';
import PlaybackRecovery from './PlaybackRecovery';
export type {AyahAudioHandle} from '../hooks/useAyahController';
interface Props {reciterId:number;verseKeys:string[];page?:boolean;onPosition:(p:AyahPosition)=>void;onState?:(s:AyahPlaybackState)=>void}
const AyahAudio=forwardRef<AyahAudioHandle,Props>(function AyahAudio(props,ref){
 const {t}=useTranslation();
 const {audio,state,tick,start,toggle,stop,retry,canPlay}=useAyahController(props);
 useImperativeHandle(ref,()=>({start,toggle,stop,retry}),[start,toggle,stop,retry]);
 return <div className={props.page?'page-audio':'audio-player'}>
  <audio ref={audio} preload="none" onTimeUpdate={event=>tick(event.currentTarget.currentTime*1000)}/>
  <button className={props.page?'page-play-button':'audio-btn'} disabled={!canPlay} aria-label={state.playing?t('chapter.pause'):t('chapter.listen')} onClick={()=>toggle()}>{state.busy?'…':state.playing?'Ⅱ':'▶'}</button>
  {props.page&&<VolumeControl/>}
  {state.error&&props.page&&<PlaybackRecovery verse={state.targetVerse!} onRetry={retry}/>}
 </div>;
});
export default AyahAudio;
