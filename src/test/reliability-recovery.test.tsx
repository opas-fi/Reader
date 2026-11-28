import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {act,cleanup,fireEvent,render,renderHook,screen,waitFor} from '@testing-library/react';
import {MemoryRouter,Routes,Route} from 'react-router-dom';
import PageReader from '../pages/PageReader';
import ChapterPage from '../pages/ChapterPage';
import App from '../App';
import {setLanguage} from '../i18n';
import {useMultiTranslation} from '../hooks/useMultiTranslation';
import {debugDiagnostic} from '../utils/debugDiagnostic';
import {installAyahMedia} from './ayah-test-fixtures';

beforeEach(()=>{vi.stubGlobal('matchMedia',vi.fn(()=>({matches:false,addEventListener(){},removeEventListener(){}})));vi.spyOn(window,'scrollTo').mockImplementation(()=>{});vi.spyOn(window,'scrollBy').mockImplementation(()=>{});localStorage.clear();setLanguage('en');Element.prototype.scrollIntoView=vi.fn();vi.stubGlobal('ResizeObserver',class{observe(){}disconnect(){}});});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();vi.unstubAllEnvs();});
it('Page Retry recovers a failed chapter catalog without remounting',async()=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;let requests=0;
 media.fetcher.mockImplementation(async(url:string)=>url==='/data/chapters.json'&&++requests===1?new Response('',{status:503}):original(url));
 const {container}=render(<MemoryRouter initialEntries={['/page/1']}><Routes><Route path="/page/:number" element={<PageReader/>}/></Routes></MemoryRouter>);
 const retry=await screen.findByRole('button',{name:'Retry'});expect(container.textContent).not.toContain('503');fireEvent.click(retry);
 await waitFor(()=>expect(container.querySelectorAll('[data-verse]')).toHaveLength(7));expect(requests).toBe(2);expect(screen.queryByRole('alert')).toBeNull();
});
it('a selected translation can recover after a network failure without replacing its language',async()=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;let fail=true;
 media.fetcher.mockImplementation(async(url:string)=>url==='/data/translations/fi/112.json'&&fail?new Response('',{status:503}):original(url));
 const {container}=render(<MemoryRouter initialEntries={['/chapter/112']}><Routes><Route path="/chapter/:id" element={<ChapterPage/>}/></Routes></MemoryRouter>);
 const retry=await screen.findByRole('button',{name:'Translation · Retry'});expect(container.textContent).not.toContain('503');expect(container.querySelectorAll('.verse-translation')).toHaveLength(0);
 fail=false;fireEvent.click(retry);await waitFor(()=>expect(container.querySelectorAll('.verse-translation')).toHaveLength(4));expect(localStorage.getItem('activeTranslations')).toBeNull();
});
it('Retry discards an incomplete cached translation before fetching its replacement',async()=>{
 let calls=0;vi.stubGlobal('fetch',vi.fn(async()=>new Response(JSON.stringify(++calls===1?[{number:1,text:'Partial'}]:[{number:1,text:'One'},{number:2,text:'Two'}]))));
 const {result}=renderHook(()=>useMultiTranslation(73,['fi'],{0:'en one',1:'en two'}));
 await waitFor(()=>expect(result.current.failed).toEqual(['fi']));act(()=>result.current.retry());
 await waitFor(()=>expect(result.current.texts.fi).toEqual(['One','Two']));expect(result.current.failed).toEqual([]);expect(calls).toBe(2);
});
it.each(['verses','ayah-audio'])('Chapter Retry recovers %s without exposing errors',async(kind)=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;let requests=0;
 const chapter=kind==='verses'?111:110;
 const url=kind==='verses'?'/data/verses/111.json':'/data/ayah-audio/7/110.json';
 media.fetcher.mockImplementation(async(input:string)=>input===url&&++requests===1?(kind==='verses'?new Response('',{status:503}):new Response('{"invalid":true}')):original(input));
 const {container}=render(<MemoryRouter initialEntries={['/chapter/'+chapter]}><Routes><Route path="/chapter/:id" element={<ChapterPage/>}/></Routes></MemoryRouter>);
 fireEvent.click(await screen.findByRole('button',{name:'Retry'}));
 await waitFor(()=>expect(container.querySelectorAll('.verse-item')).toHaveLength(kind==='verses'?5:3));
 await waitFor(()=>expect(screen.queryByRole('button',{name:'Retry'})).toBeNull());expect(requests).toBe(2);
});
it.each([[],[{number:1,text:'   '}],[{number:1,text:9}],{}].map((data,index)=>({data,chapter:80+index})))('rejects unusable translation content %j',async({data,chapter})=>{
 vi.stubGlobal('fetch',vi.fn(async()=>new Response(JSON.stringify(data))));
 const {result}=renderHook(()=>useMultiTranslation(chapter,['fi']));
 await waitFor(()=>expect(result.current.failed).toEqual(['fi']));
});
it.each(['/chapter/1','/page/1','/'])('skip link preserves route %s and focuses its main content',async(route)=>{
 installAyahMedia();window.location.hash='#'+route;const {container}=render(<App/>);
 await act(async()=>{});
 const main=container.querySelector('#main-content')!;const before=window.location.hash;fireEvent.click(container.querySelector('.skip-nav')!);
 expect(window.location.hash).toBe(before);expect(document.activeElement).toBe(main);
 const lookup=vi.spyOn(document,'getElementById').mockReturnValueOnce(null);fireEvent.click(container.querySelector('.skip-nav')!);expect(window.location.hash).toBe(before);lookup.mockRestore();
});
it.each([['development',undefined,true],['production','true',true],['production',undefined,false]])('diagnostics mode=%s debug=%s enabled=%s',(mode,debug,enabled)=>{
 vi.stubEnv('MODE',mode);vi.stubEnv('VITE_DEBUG',debug);const warn=vi.spyOn(console,'warn').mockImplementation(()=>{});debugDiagnostic('resource',Error('private details'));expect(warn.mock.calls.length).toBe(enabled?1:0);
});

it('a stalled audio-readiness request exposes neutral Retry and recovers in the existing Chapter route',async()=>{
 vi.useFakeTimers();
 try{
  const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;let calls=0;
  media.fetcher.mockImplementation((url:string)=>url==='/data/ayah-audio/7/109.json'&&++calls===1?new Promise(()=>{}):original(url));
  const {container}=render(<MemoryRouter initialEntries={['/chapter/109']}><Routes><Route path="/chapter/:id" element={<ChapterPage/>}/></Routes></MemoryRouter>);
  await act(async()=>{await vi.advanceTimersByTimeAsync(0);});expect(container.querySelectorAll('.verse-item')).toHaveLength(6);
  await act(async()=>{await vi.advanceTimersByTimeAsync(30000);});const retry=screen.getByRole('button',{name:'Retry'});
  expect(container.textContent).not.toContain('Resource request timed out');
  await act(async()=>{fireEvent.click(retry);await vi.advanceTimersByTimeAsync(0);});
  expect(calls).toBe(2);expect(screen.queryByRole('button',{name:'Retry'})).toBeNull();const playButton=container.querySelector<HTMLButtonElement>('.audio-btn');expect(playButton).not.toBeNull();expect(playButton!.disabled).toBe(false);
 }finally{cleanup();vi.useRealTimers();}
});
