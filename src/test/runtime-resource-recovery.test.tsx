import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {act,cleanup,fireEvent,render,renderHook,screen,waitFor} from '@testing-library/react';
import {MemoryRouter,Route,Routes} from 'react-router-dom';
import {readFileSync} from 'node:fs';
import HomePage from '../pages/HomePage';
import ChapterPage from '../pages/ChapterPage';
import PageReader from '../pages/PageReader';
import {useWords} from '../hooks/useWords';
import {useReflections} from '../hooks/useReflections';
import {cachedJson,forgetJson,loadJson} from '../hooks/useJsonResource';
import {resolveAyah} from '../utils/ayahAudio';
import {setLanguage} from '../i18n';
import {installAyahMedia} from './ayah-test-fixtures';
const read=(url:string)=>JSON.parse(readFileSync('public'+url,'utf8'));
const paths=['/data/chapters.json','/data/verses/112.json','/data/words/112.json','/data/reflections/fi/112.json','/data/ayah-audio/7/112.json','/ayah-audio-manifest.json'];
beforeEach(()=>{localStorage.clear();setLanguage('en');paths.forEach(forgetJson);vi.spyOn(window,'scrollBy').mockImplementation(()=>{});Element.prototype.scrollIntoView=vi.fn();vi.stubGlobal('ResizeObserver',class{observe(){}disconnect(){}});});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();});
function open(route:string){return render(<MemoryRouter initialEntries={[route]}><Routes><Route path="/" element={<HomePage/>}/><Route path="/chapter/:id" element={<ChapterPage/>}/><Route path="/page/:number" element={<PageReader/>}/></Routes></MemoryRouter>);}
it.each(['shape','duplicate ID','missing ID'])('malformed catalog (%s) offers neutral recovery rather than a rendering crash',async(kind)=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;let calls=0;
 const bad=read('/data/chapters.json');if(kind==='duplicate ID')bad[0].id=2;if(kind==='missing ID')bad.pop();
 media.fetcher.mockImplementation((url:string)=>url==='/data/chapters.json'&&++calls===1?Promise.resolve(new Response(JSON.stringify(kind==='shape'?{}:bad))):original(url));
 const {container}=open('/');const retry=await screen.findByRole('button',{name:'Retry'});expect(container.textContent).not.toContain('Invalid reader resource');expect(cachedJson('/data/chapters.json')).toBeUndefined();fireEvent.click(retry);
 await waitFor(()=>expect(container.querySelectorAll('.chapter-card')).toHaveLength(114));expect(calls).toBe(2);
});
it('malformed verse content recovers on the same Chapter route and requested verse',async()=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;let calls=0;
 media.fetcher.mockImplementation((url:string)=>url==='/data/verses/112.json'&&++calls===1?Promise.resolve(new Response('{}')):original(url));
 const {container}=open('/chapter/112?verse=3');fireEvent.click(await screen.findByRole('button',{name:'Retry'}));
 await waitFor(()=>expect(container.querySelectorAll('.verse-item')).toHaveLength(4));expect(container.querySelector<HTMLSelectElement>('.rbar-verse-jump select')?.value).toBe('3');expect(calls).toBe(2);
});
it('Chapter Retry restores missing embedded English while Arabic Page mode keeps its optional-English contract',async()=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;let calls=0;const missing=read('/data/verses/112.json');delete missing[0].translation;
 media.fetcher.mockImplementation((url:string)=>url==='/data/verses/112.json'&&++calls===1?Promise.resolve(new Response(JSON.stringify(missing))):original(url));
 const {container}=open('/chapter/112');const retry=await screen.findByRole('button',{name:'Retry'});expect(container.textContent).not.toContain('Missing embedded translation');fireEvent.click(retry);
 await waitFor(()=>expect(container.querySelectorAll('.verse-item')).toHaveLength(4));expect(calls).toBe(2);expect(container.querySelector('#v1 .verse-translation')?.textContent).toBe(read('/data/translations/fi/112.json')[0].text);
});
it('Page English selection can Retry absent embedded English while Arabic remains readable',async()=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;let calls=0;const missing=read('/data/verses/112.json');delete missing[0].translation;
 media.fetcher.mockImplementation((url:string)=>url==='/data/verses/112.json'&&++calls===1?Promise.resolve(new Response(JSON.stringify(missing))):original(url));
 const {container}=open('/page/604');await waitFor(()=>expect(container.querySelectorAll('[data-verse]')).toHaveLength(15));
 fireEvent.change(screen.getByLabelText('Translation'),{target:{value:'en'}});fireEvent.click(screen.getByRole('button',{name:'Translation'}));
 fireEvent.click(await screen.findByRole('button',{name:'Retry'}));await waitFor(()=>expect(screen.queryByRole('alert')).toBeNull());expect(calls).toBe(2);
 expect(container.querySelector('[data-verse="112:1"]')?.textContent).toContain(read('/data/verses/112.json')[0].translation);
 expect((screen.getByLabelText('Translation') as HTMLSelectElement).value).toBe('en');
});
it('invalid optional words fall back safely, are not cached, and can load again',async()=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;let calls=0;
 media.fetcher.mockImplementation((url:string)=>url==='/data/words/112.json'&&++calls===1?Promise.resolve(new Response('{"112:1":{}}')):original(url));
 const hook=renderHook(()=>useWords(112));await waitFor(()=>expect(calls).toBe(1));await act(async()=>{});expect(hook.result.current).toEqual({});expect(cachedJson('/data/words/112.json')).toBeUndefined();hook.unmount();
 const again=renderHook(()=>useWords(112));await waitFor(()=>expect(again.result.current['112:1']?.length).toBeGreaterThan(0));expect(calls).toBe(2);
});
it.each([false,true])('invalid optional reflection values remain unavailable without empty placeholders (global=%s)',async(global)=>{
 if(global)localStorage.setItem('reflectionLang','fi');
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;
 media.fetcher.mockImplementation((url:string)=>url==='/data/reflections/fi/112.json'?Promise.resolve(new Response('{"1":{"bad":true}}')):original(url));
 const {container}=open('/chapter/112');await waitFor(()=>expect(container.querySelectorAll('.verse-item')).toHaveLength(4));await act(async()=>{});
 expect(container.querySelectorAll('.verse-reflection-row')).toHaveLength(0);expect(container.querySelector('.verse-reflection-details')).toBeNull();
 if(!global)expect(container.querySelector('#v1 .verse-reflect')?.hasAttribute('disabled')).toBe(true);
 expect(cachedJson('/data/reflections/fi/112.json')).toBeUndefined();expect(container.textContent).not.toContain('Invalid reader resource');
});
it('malformed Page words and global reflections do not crash reading or render placeholders',async()=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;
 media.fetcher.mockImplementation((url:string)=>url==='/data/words/112.json'?Promise.resolve(new Response('[]')):url.startsWith('/data/reflections/fi/')?Promise.resolve(new Response('{"1":9}')):original(url));
 const {container}=open('/page/604');await waitFor(()=>expect(container.querySelectorAll('[data-verse]')).toHaveLength(15));
 fireEvent.click(container.querySelector('.page-reader-settings summary')!);fireEvent.click(screen.getByRole('switch'));
 await act(async()=>{});expect(container.querySelector('[data-verse="112:1"] [data-word-position]')).not.toBeNull();expect(container.querySelector('.page-reflections')).toBeNull();
});
it('an invalid reflection resource can be loaded again after its server data is corrected',async()=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;let calls=0;
 media.fetcher.mockImplementation((url:string)=>url==='/data/reflections/fi/112.json'?(calls++,Promise.resolve(new Response(JSON.stringify(calls===1?{'1':9}:{'1':'Reflection'})))):original(url));
 const first=renderHook(()=>useReflections(112,'fi'));await waitFor(()=>expect(first.result.current.reflectionsLoaded).toBe(true));expect(first.result.current.reflections).toBeNull();first.unmount();
 const second=renderHook(()=>useReflections(112,'fi'));await waitFor(()=>expect(second.result.current.reflections?.['1']).toBe('Reflection'));expect(calls).toBe(2);
});
it.each(['wrong verse','wrong reciter','malformed segment'])('rejects %s metadata before assigning audio, then recovers',async(kind)=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;let calls=0;const bad=read('/data/ayah-audio/7/112.json');
 if(kind==='wrong verse')bad.verses[1].audioUrl='https://verses.quran.com/Alafasy/mp3/112003.mp3';
 if(kind==='wrong reciter')bad.verses[1].audioUrl='https://verses.quran.com/Sudais/mp3/112002.mp3';
 if(kind==='malformed segment')bad.verses[1].segments[0].positions=[999];
 media.fetcher.mockImplementation((url:string)=>url==='/data/ayah-audio/7/112.json'&&++calls===1?Promise.resolve(new Response(JSON.stringify(bad))):original(url));
 const {container}=open('/chapter/112?verse=2');const retry=await screen.findByRole('button',{name:'Retry'});expect(container.querySelector('audio')?.getAttribute('src')).toBeNull();fireEvent.click(retry);
 await waitFor(()=>expect(container.querySelector('.bp-btn-main')?.hasAttribute('disabled')).toBe(false));fireEvent.click(container.querySelector('.bp-btn-main')!);
 await waitFor(()=>expect(container.querySelector('audio')?.getAttribute('src')).toContain('112002.mp3'));expect(calls).toBe(2);
});
it('a mismatched local verse path is rejected and a corrected manifest can retry',async()=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;let calls=0;
 media.fetcher.mockImplementation((url:string)=>url==='/ayah-audio-manifest.json'&&++calls===1?Promise.resolve(new Response(JSON.stringify({'7/112:2':{url:'/audio/ayah/7/112003.mp3',providerUrl:'https://verses.quran.com/Alafasy/mp3/112002.mp3'}}))):original(url));
 await expect(resolveAyah(7,'112:2')).rejects.toThrow('identity mismatch');expect(cachedJson('/ayah-audio-manifest.json')).toBeUndefined();expect((await resolveAyah(7,'112:2')).url).toContain('112002.mp3');expect(calls).toBe(2);
});
it('reordered complete Chapter verses render canonically and remain cached without mutation',async()=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;const reversed=read('/data/verses/112.json').reverse();
 media.fetcher.mockImplementation((url:string)=>url==='/data/verses/112.json'?Promise.resolve(new Response(JSON.stringify(reversed))):original(url));
 const {container}=open('/chapter/112');await waitFor(()=>expect(container.querySelectorAll('.verse-item')).toHaveLength(4));
 expect([...container.querySelectorAll('.verse-item')].map(v=>v.id)).toEqual(['v1','v2','v3','v4']);expect(await loadJson('/data/verses/112.json')).toEqual(reversed);
});
