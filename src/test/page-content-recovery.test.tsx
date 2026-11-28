import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {MemoryRouter,Route,Routes} from 'react-router-dom';
import {readFileSync} from 'node:fs';
import PageReader from '../pages/PageReader';
import type {Verse} from '../types';
import {forgetJson} from '../hooks/useJsonResource';
import {setLanguage} from '../i18n';
import {installAyahMedia} from './ayah-test-fixtures';
const verses=JSON.parse(readFileSync('public/data/verses/1.json','utf8')) as Verse[];
const finnish=JSON.parse(readFileSync('public/data/translations/fi/1.json','utf8')) as {number:number;text:string}[];
beforeEach(()=>{
 localStorage.clear();setLanguage('en');
 for(const url of ['/data/verses/1.json','/data/translations/fi/1.json'])forgetJson(url);
 vi.stubGlobal('ResizeObserver',class{observe(){}disconnect(){}});
});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();});
function open(route='/page/1'){return render(<MemoryRouter initialEntries={[route]}><Routes><Route path="/page/:number" element={<PageReader/>}/></Routes></MemoryRouter>);}
const badTranslations=[
 {name:'incomplete',data:finnish.slice(0,1)},
 {name:'duplicate',data:[finnish[0],finnish[0],...finnish.slice(2)]},
 {name:'blank',data:finnish.map((v,i)=>i===1?{...v,text:'   '}:v)},
 {name:'wrong text type',data:finnish.map((v,i)=>i===1?{...v,text:9}:v)},
 {name:'wrong container',data:{}},
 {name:'empty list',data:[]},
 {name:'null entry',data:[null,...finnish.slice(1)]},
 {name:'non-integer number',data:[{...finnish[0],number:'1'},...finnish.slice(1)]},
 {name:'non-positive number',data:[{...finnish[0],number:0},...finnish.slice(1)]},
];
it.each(badTranslations)('Retry refetches $name Finnish content without substituting language',async({data})=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;let translations=0,verseRequests=0;
 media.fetcher.mockImplementation((url:string)=>{
  if(url==='/data/verses/1.json')verseRequests++;
  return url==='/data/translations/fi/1.json'?Promise.resolve(new Response(JSON.stringify(++translations===1?data:[...finnish].reverse()))):original(url);
 });
 const {container}=open();await waitFor(()=>expect(container.querySelectorAll('[data-verse]')).toHaveLength(7));
 fireEvent.click(screen.getByRole('button',{name:'Translation'}));
 const retry=await screen.findByRole('button',{name:'Retry'});
 expect(container.textContent).not.toMatch(/Missing translation|Invalid page|HTTP/);
 fireEvent.click(retry);
 await waitFor(()=>expect(screen.queryByRole('alert')).toBeNull());
 expect(translations).toBe(2);expect(verseRequests).toBe(1);
 expect((screen.getByLabelText('Translation') as HTMLSelectElement).value).toBe('fi');
 for(const row of finnish)expect(container.querySelector('[data-verse="1:'+row.number+'"]')?.textContent).toContain(row.text);
 fireEvent.click(screen.getByRole('button',{name:'Arabic'}));await waitFor(()=>expect(container.querySelector('[data-word-position]')).not.toBeNull());
 fireEvent.click(screen.getByRole('button',{name:'Translation'}));await screen.findByText(finnish[0].text,{exact:false});expect(translations).toBe(2);expect(verseRequests).toBe(1);
});

it.each(['',9])('Retry replaces invalid embedded English content (%s) without a language substitution',async(text)=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;let calls=0;
 media.fetcher.mockImplementation((url:string)=>url==='/data/verses/1.json'?Promise.resolve(new Response(JSON.stringify(++calls===1?verses.map((v,i)=>i===1?{...v,translation:text}:v):verses))):original(url));
 const {container}=open();fireEvent.click(await screen.findByRole('button',{name:'Retry'}));
 await waitFor(()=>expect(container.querySelectorAll('[data-verse]')).toHaveLength(7));
 fireEvent.change(screen.getByLabelText('Translation'),{target:{value:'en'}});fireEvent.click(screen.getByRole('button',{name:'Translation'}));
 await waitFor(()=>expect(container.querySelector('[data-verse="1:2"]')?.textContent).toContain(verses[1].translation));
 expect(calls).toBe(2);expect((screen.getByLabelText('Translation') as HTMLSelectElement).value).toBe('en');
 expect(container.querySelector('[data-verse="1:2"]')?.textContent).toContain(verses[1].translation);
});

it('a multi-Surah page retries only the unusable dependency and keeps healthy translations cached',async()=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;const calls=new Map<string,number>();
 for(const surah of [112,113,114])for(const type of ['verses','translations/fi'])forgetJson('/data/'+type+'/'+surah+'.json');
 media.fetcher.mockImplementation((url:string)=>{
  calls.set(url,(calls.get(url)??0)+1);
  if(url==='/data/translations/fi/112.json'&&calls.get(url)===1)return Promise.resolve(new Response('[]'));
  return original(url);
 });
 const {container}=open('/page/604');await waitFor(()=>expect(container.querySelectorAll('[data-verse]')).toHaveLength(15));
 fireEvent.click(screen.getByRole('button',{name:'Translation'}));fireEvent.click(await screen.findByRole('button',{name:'Retry'}));
 await waitFor(()=>expect(screen.queryByRole('alert')).toBeNull());expect(container.querySelectorAll('[data-verse]')).toHaveLength(15);
 expect(calls.get('/data/translations/fi/112.json')).toBe(2);
 for(const surah of [112,113,114])expect(calls.get('/data/verses/'+surah+'.json')).toBe(1);
 for(const surah of [113,114])expect(calls.get('/data/translations/fi/'+surah+'.json')).toBe(1);
});

const badVerses=[
 {name:'missing verse',data:verses.slice(0,6)},
 {name:'duplicate verse',data:[verses[0],verses[0],...verses.slice(2)]},
 {name:'blank Arabic',data:verses.map((v,i)=>i===1?{...v,arabic:'  '}:v)},
 {name:'wrong Arabic type',data:verses.map((v,i)=>i===1?{...v,arabic:9}:v)},
 {name:'wrong identity',data:verses.map((v,i)=>i===1?{...v,key:'2:2'}:v)},
 {name:'wrong container',data:{}},
];
it.each(badVerses)('Retry refetches $name and renders reordered corrected verses canonically',async({data})=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;let calls=0;
 media.fetcher.mockImplementation((url:string)=>url==='/data/verses/1.json'?Promise.resolve(new Response(JSON.stringify(++calls===1?data:[...verses].reverse()))):original(url));
 const {container}=open();fireEvent.click(await screen.findByRole('button',{name:'Retry'}));
 await waitFor(()=>expect(container.querySelectorAll('[data-verse]')).toHaveLength(7));
 expect(calls).toBe(2);expect(screen.queryByRole('alert')).toBeNull();
 expect([...container.querySelectorAll('[data-verse]')].map(v=>v.getAttribute('data-verse'))).toEqual(verses.map(v=>v.key));
});
