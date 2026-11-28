import {useCallback,useLayoutEffect,useRef,useState} from 'react';
import {AyahPlayback} from '../utils/ayahPlayback';
import type {AyahPlaybackState} from '../utils/ayahPlayback';
import type {AyahPosition} from '../utils/ayahAudio';
import {useAudioClock} from './useAudioClock';
import {useAudioVolume} from './useAudioVolume';
export interface AyahAudioHandle {
 start:(key:string,single?:boolean)=>void;
 toggle:(key:string,single?:boolean)=>void;
 stop:()=>void;
 retry:()=>void;
}
interface Options {
 reciterId:number;
 verseKeys:string[];
 onPosition:(position:AyahPosition)=>void;
 onState?:(state:AyahPlaybackState)=>void;
}
/** Own one foreground element/player; notifications only use committed callbacks. */
export function useAyahController(options:Options){
 const audio=useRef<HTMLAudioElement>(null);
 const player=useRef<AyahPlayback|null>(null);
 const callbacks=useRef(options);
 const [state,setState]=useState<AyahPlaybackState>({playing:false,busy:false,error:false,source:'',basmala:false});
 const signature=options.verseKeys.join(',');
 useLayoutEffect(()=>{callbacks.current=options;},[options]);
 const tick=useCallback((milliseconds:number)=>player.current?.tick(milliseconds),[]);
 useAudioVolume(audio);
 useAudioClock(audio,tick);
 // Install the range before this commit exposes ready controls to interaction.
 useLayoutEffect(()=>{
  const instance=new AyahPlayback(
   audio.current!,options.reciterId,signature.split(',').filter(Boolean),
   position=>callbacks.current.onPosition(position),
   next=>{setState(next);callbacks.current.onState?.(next);},
  );
  player.current=instance;
  return()=>{instance.dispose();player.current=null;};
 },[options.reciterId,signature]);
 const start=useCallback((key:string,single?:boolean)=>{void player.current?.start(key,single);},[]);
 const toggle=useCallback((key?:string,single?:boolean)=>{void player.current?.toggle(key,single);},[]);
 const stop=useCallback(()=>player.current?.stop(),[]);
 const retry=useCallback(()=>{void player.current?.retry();},[]);
 return {audio,state,tick,start,toggle,stop,retry,canPlay:!state.busy&&Boolean(signature)};
}
