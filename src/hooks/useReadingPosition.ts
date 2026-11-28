import {useEffect} from 'react';import type {RefObject} from 'react';
import {saveReadingPosition} from '../utils/readingPosition';
interface Options {owner:string;mode:'chapter'|'page';chapter:number;verse:number;ready:boolean;playing:boolean;scrollRef:RefObject<HTMLElement|null>}
/** Save verse boundaries immediately; save manual scroll after settling. No word-clock dependency. */
export function useReadingPosition({owner,mode,chapter,verse,ready,playing,scrollRef}:Options){
 useEffect(()=>{if(ready)saveReadingPosition(mode,chapter,verse);},[owner,mode,chapter,verse,ready]);
 useEffect(()=>{
  const root=scrollRef.current;if(!ready||!root||playing)return;
  let manual=false,timer:ReturnType<typeof setTimeout>|undefined;
  const intent=()=>{manual=true;};
  const key=(event:KeyboardEvent)=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key)&&!(event.target instanceof Element&&event.target.closest('input,select,textarea,[contenteditable]')))intent();};
  const scroll=()=>{
   if(!manual)return;
   clearTimeout(timer);timer=setTimeout(()=>{
    manual=false;
    const bounds=root.getBoundingClientRect(),top=Math.max(0,bounds.top),bottom=Math.min(window.innerHeight,bounds.bottom);
    const visible=[...root.querySelectorAll<HTMLElement>(mode==='chapter'?'.verse-item[id^="v"]':'[data-verse]')].find(el=>{const rect=el.getBoundingClientRect();return rect.bottom>top+16&&rect.top<bottom-16;});
    if(visible){const [surah,number]=mode==='chapter'?[chapter,Number(visible.id.slice(1))]:(visible.dataset.verse!).split(':').map(Number);saveReadingPosition(mode,surah,number);}
   },500);
  };
  for(const event of ['wheel','touchmove','pointerdown'])root.addEventListener(event,intent,{passive:true});
  root.addEventListener('scroll',scroll,{passive:true});window.addEventListener('keydown',key);
  if(mode==='chapter')window.addEventListener('scroll',scroll,{passive:true});
  return ()=>{clearTimeout(timer);for(const event of ['wheel','touchmove','pointerdown'])root.removeEventListener(event,intent);root.removeEventListener('scroll',scroll);window.removeEventListener('keydown',key);if(mode==='chapter')window.removeEventListener('scroll',scroll);};
 },[owner,mode,chapter,verse,ready,playing,scrollRef]);
}
