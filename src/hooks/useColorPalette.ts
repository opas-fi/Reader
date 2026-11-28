import {getPreference,setPreference} from '../utils/preferences';
import {useEffect,useSyncExternalStore} from 'react';

export type ColorPalette='legacy'|'current';
export const colorPaletteSnapshot=():ColorPalette=>getPreference('colorPalette')==='legacy'?'legacy':'current';
export function setColorPalette(palette:ColorPalette){
 setPreference('colorPalette',palette);
 window.dispatchEvent(new Event('reader-palette-change'));
}
function subscribe(listener:()=>void){
 window.addEventListener('reader-palette-change',listener);
 window.addEventListener('storage',listener);
 return()=>{window.removeEventListener('reader-palette-change',listener);window.removeEventListener('storage',listener);};
}
export function useColorPalette(){
 const palette=useSyncExternalStore(subscribe,colorPaletteSnapshot);
 useEffect(()=>{document.documentElement.dataset.palette=palette;},[palette]);
 return [palette,setColorPalette] as const;
}
