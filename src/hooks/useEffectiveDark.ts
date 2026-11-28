import {useSyncExternalStore} from 'react';
const query='(prefers-color-scheme: dark)';
function subscribe(listener:()=>void){
 const media=window.matchMedia(query);
 media.addEventListener('change',listener);
 return()=>media.removeEventListener('change',listener);
}
function snapshot(){return window.matchMedia(query).matches;}
/** Keep React controls aligned with CSS while respecting an explicit override. */
export function useEffectiveDark(theme:'light'|'dark'|'system'){
 const systemDark=useSyncExternalStore(subscribe,snapshot);
 return theme==='dark'||(theme==='system'&&systemDark);
}
