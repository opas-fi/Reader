import {readReciterPreference} from '../utils/preferences';
import {forwardRef} from 'react';
import AyahAudio from './AyahAudio';
import type {AyahAudioHandle} from './AyahAudio';
import type {AyahPosition} from '../utils/ayahAudio';
import type {AyahPlaybackState} from '../utils/ayahPlayback';
import {pagePositions} from '../utils/pageNavigation';
const PageAudio=forwardRef<AyahAudioHandle,{page:number;reciterId?:number;onPosition?:(position:AyahPosition)=>void;onState?:(state:AyahPlaybackState)=>void}>(function PageAudio({page,reciterId,onPosition,onState},ref){
 const id=reciterId??readReciterPreference();
 return <AyahAudio ref={ref} page reciterId={id} verseKeys={pagePositions(page).map(p=>`${p.surah}:${p.verse}`)} onPosition={p=>onPosition?.(p)} onState={onState}/>;
});
export default PageAudio;
