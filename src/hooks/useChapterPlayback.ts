import {useCallback,useEffect,useRef} from 'react';
import type {Verse} from '../types';
import type {AyahPosition} from '../utils/ayahAudio';
import {emptyAyahPosition} from '../utils/ayahAudio';
import type {AyahPlaybackState} from '../utils/ayahPlayback';
import type {AyahAudioHandle} from './useAyahController';
import {useResettableState} from './useResettableState';
interface Options {chapterId:number;requestedVerse:number;verses:Verse[];loading:boolean}
/** Chapter selection/transport ownership, independent of toolbar or verse layout. */
export function useChapterPlayback({chapterId,requestedVerse,verses,loading}:Options){
 const ready=!loading&&verses.length>0&&verses[0].key.startsWith(chapterId+':');
 const initial=ready?(verses.find(verse=>verse.number===requestedVerse)?.number??1):(Number.isInteger(requestedVerse)&&requestedVerse>0?requestedVerse:1);
 const [selectedVerse,setSelectedVerse]=useResettableState(chapterId+'/'+requestedVerse+'/'+ready,initial);
 const [playback,setPlayback]=useResettableState<AyahPosition>(String(chapterId),emptyAyahPosition);
 const [playbackState,setPlaybackState]=useResettableState<AyahPlaybackState>(String(chapterId),()=>({playing:false,busy:false,error:false,source:'',basmala:false}));
 const player=useRef<AyahAudioHandle>(null);
 useEffect(()=>{
  if(!ready)return;
  const target=verses.find(verse=>verse.number===requestedVerse);
  if(target&&requestedVerse>1)document.getElementById('v'+target.number)?.scrollIntoView({block:'start'});
 },[ready,verses,requestedVerse]);
 const onPosition=useCallback((position:AyahPosition)=>{
  if(position.verse&&!position.verse.startsWith(chapterId+':'))return;
  setPlayback(position);
  if(position.verse)setSelectedVerse(Number(position.verse.split(':')[1]));
 },[chapterId,setPlayback,setSelectedVerse]);
 const seekToVerse=useCallback((key:string)=>{
  setSelectedVerse(Number(key.split(':')[1]));
  player.current?.start(key);
 },[setSelectedVerse]);
 const playVerse=useCallback((verse:Verse)=>{
  setSelectedVerse(verse.number);
  player.current?.toggle(verse.key,true);
 },[setSelectedVerse]);
 return {player,selectedVerse,setSelectedVerse,playback,playbackState,setPlaybackState,onPosition,seekToVerse,playVerse};
}
