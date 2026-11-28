import {useEffectiveDark} from '../hooks/useEffectiveDark';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {act,cleanup,fireEvent,render,renderHook,screen,waitFor} from '@testing-library/react';
import App from '../App';
import {setLanguage} from '../i18n';
import {installAyahMedia} from './ayah-test-fixtures';
let dark=false;
const listeners=new Set<()=>void>();
const add=vi.fn((_event:string,listener:()=>void)=>listeners.add(listener));
const remove=vi.fn((_event:string,listener:()=>void)=>listeners.delete(listener));
function os(value:boolean){act(()=>{dark=value;listeners.forEach(listener=>listener());});}
beforeEach(()=>{dark=false;listeners.clear();add.mockClear();remove.mockClear();localStorage.clear();setLanguage('en');installAyahMedia();vi.stubGlobal('matchMedia',()=>({get matches(){return dark;},addEventListener:add,removeEventListener:remove}));vi.stubGlobal('ResizeObserver',class{observe(){}disconnect(){}});vi.spyOn(window,'scrollBy').mockImplementation(()=>{});Element.prototype.scrollIntoView=vi.fn();});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();localStorage.clear();for(const name of ['theme','bg','palette'])delete document.documentElement.dataset[name];});
it('System updates toolbar, background notes and preset application immediately without route or palette changes',async()=>{
 localStorage.setItem('theme','system');localStorage.setItem('bgPreset','parchment');localStorage.setItem('colorPalette','legacy');window.location.hash='/chapter/112';const {container,unmount}=render(<App/>);
 await waitFor(()=>expect(container.querySelectorAll('.verse-item')).toHaveLength(4));expect(screen.getByRole('button',{name:'Dark mode'})).toBeTruthy();expect(document.documentElement.dataset.bg).toBe('parchment');
 fireEvent.click(screen.getByRole('button',{name:'View'}));expect(container.querySelector('.background-note')).toBeNull();os(true);
 expect(screen.getByRole('button',{name:'Light mode'})).toBeTruthy();expect(container.querySelector('.background-note')).not.toBeNull();expect(document.documentElement.dataset.bg).toBeUndefined();expect(document.documentElement.dataset.theme).toBeUndefined();expect(document.documentElement.dataset.palette).toBe('legacy');expect(localStorage.getItem('bgPreset')).toBe('parchment');expect(window.location.hash).toBe('#/chapter/112');
 os(false);expect(screen.getByRole('button',{name:'Dark mode'})).toBeTruthy();expect(container.querySelector('.background-note')).toBeNull();expect(document.documentElement.dataset.bg).toBe('parchment');unmount();expect(listeners.size).toBe(0);expect(remove).toHaveBeenCalled();
});
it.each(['light','dark'])('explicit %s ignores OS changes and preserves its background policy',async theme=>{
 localStorage.setItem('theme',theme);localStorage.setItem('bgPreset','sage');window.location.hash='#/home';const {unmount}=render(<App/>);await waitFor(()=>expect(screen.getAllByRole('link').length).toBeGreaterThan(2));
 fireEvent.click(document.querySelector('.home-appearance > summary')!);expect(screen.getByLabelText('Theme')).toHaveValue(theme);os(true);os(false);expect(screen.getByLabelText('Theme')).toHaveValue(theme);expect(document.documentElement.dataset.theme).toBe(theme);expect(document.documentElement.dataset.bg).toBe(theme==='dark'?undefined:'sage');unmount();expect(listeners.size).toBe(0);
});

it('returning to System reads the current OS value and unsubscription removes exactly the listener',()=>{
 const {result,rerender,unmount}=renderHook(({theme}:{theme:'light'|'dark'|'system'})=>useEffectiveDark(theme),{initialProps:{theme:'system'}});
 expect(result.current).toBe(false);os(true);expect(result.current).toBe(true);rerender({theme:'light'});expect(result.current).toBe(false);os(false);os(true);expect(result.current).toBe(false);rerender({theme:'system'});expect(result.current).toBe(true);rerender({theme:'dark'});os(false);expect(result.current).toBe(true);rerender({theme:'system'});expect(result.current).toBe(false);unmount();expect(remove).toHaveBeenCalledWith('change',add.mock.calls[0][1]);expect(listeners.size).toBe(0);
});
