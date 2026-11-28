import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {act,cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import {MemoryRouter,Route,Routes} from 'react-router-dom';
import ChapterPage from '../pages/ChapterPage';
import HomePage from '../pages/HomePage';
import {forgetJson} from '../hooks/useJsonResource';
import i18n,{setLanguage} from '../i18n';
import {installAyahMedia} from './ayah-test-fixtures';

beforeEach(()=>{
 localStorage.clear();setLanguage('en');forgetJson('/data/chapters.json');
 vi.spyOn(window,'scrollTo').mockImplementation(()=>{});
 vi.spyOn(window,'scrollBy').mockImplementation(()=>{});
 Element.prototype.scrollIntoView=vi.fn();
});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();});
function open(route='/chapter/112?verse=3'){
 return render(<MemoryRouter initialEntries={[route]}><Routes><Route path="/home" element={<HomePage/>}/><Route path="/chapter/:id" element={<ChapterPage/>}/></Routes></MemoryRouter>);
}

it('recovers a failed Chapter catalog in place, retaining navigation and the requested verse',async()=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;
 let calls=0,finish!:(response:Response)=>void;
 media.fetcher.mockImplementation((url:string)=>url==='/data/chapters.json'?(++calls===1?Promise.resolve(new Response('',{status:503})):new Promise<Response>(resolve=>finish=resolve)):original(url));
 const {container}=open();
 await waitFor(()=>expect(container.querySelectorAll('.verse-item')).toHaveLength(4));
 expect(container.querySelector('.reader-bar .rbar-back')?.getAttribute('href')).toBe('/home');
 const retry=screen.getByRole('button',{name:'Retry'});
 expect(container.textContent).not.toContain('503');expect(container.querySelector('.bottom-player')).toBeNull();
 fireEvent.click(retry);await waitFor(()=>expect(calls).toBe(2));
 expect(screen.getByRole('status').textContent).toContain('Loading');
 expect(container.querySelector('.reader-bar .rbar-back')).not.toBeNull();
 await act(async()=>{finish(await original('/data/chapters.json'));});
 await waitFor(()=>expect(container.querySelector('.bp-btn-main')?.hasAttribute('disabled')).toBe(false));
 expect(screen.queryByRole('alert')).toBeNull();
 expect(container.querySelector<HTMLSelectElement>('.rbar-surah-select')?.value).toBe('112');
 expect(container.querySelector<HTMLSelectElement>('.rbar-verse-jump select')?.value).toBe('3');
 fireEvent.click(screen.getByRole('button',{name:'Reciter'}));
 expect(screen.getByRole('combobox',{name:'Reciter'})).not.toBeNull();
 fireEvent.click(container.querySelector('.bp-btn-main')!);
 await waitFor(()=>expect(container.querySelector('audio')?.getAttribute('src')).toContain('112003.mp3'));
 expect(calls).toBe(2);
});

it('keeps a usable way home after repeated catalog failures',async()=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;let calls=0;
 media.fetcher.mockImplementation((url:string)=>url==='/data/chapters.json'&&++calls<=2?Promise.resolve(new Response('',{status:503})):original(url));
 const {container}=open();fireEvent.click(await screen.findByRole('button',{name:'Retry'}));
 await waitFor(()=>expect(calls).toBe(2));await screen.findByRole('button',{name:'Retry'});
 fireEvent.click(container.querySelector('.reader-bar .rbar-back')!);
 await waitFor(()=>expect(container.querySelectorAll('.chapter-card')).toHaveLength(114));expect(calls).toBe(3);
 expect(container.querySelector('.chapter-page')).toBeNull();
});

it('late catalog completion uses the current route rather than the chapter left behind',async()=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;let calls=0,finish!:(response:Response)=>void;
 media.fetcher.mockImplementation((url:string)=>url==='/data/chapters.json'?(calls++,new Promise<Response>(resolve=>finish=resolve)):original(url));
 const {container}=open();await waitFor(()=>expect(container.querySelectorAll('.verse-item')).toHaveLength(4));
 expect(screen.getByRole('status')).not.toBeNull();expect(container.querySelector('.reader-bar .rbar-back')).not.toBeNull();
 fireEvent.click(container.querySelector('.chapter-nav [href="/chapter/113"]')!);
 await waitFor(()=>expect(container.querySelector('#v5')).not.toBeNull());
 await act(async()=>{finish(await original('/data/chapters.json'));});
 await waitFor(()=>expect(container.querySelector<HTMLSelectElement>('.rbar-surah-select')?.value).toBe('113'));
 expect(container.querySelectorAll('.verse-item')).toHaveLength(5);
 expect(container.querySelector<HTMLSelectElement>('.rbar-verse-jump select')?.value).toBe('1');expect(calls).toBe(1);
 expect(container.querySelector('.bottom-player')).not.toBeNull();
});

it('reuses a healthy catalog when navigating from Home to Chapter',async()=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;let calls=0;
 media.fetcher.mockImplementation((url:string)=>{if(url==='/data/chapters.json')calls++;return original(url);});
 const {container}=open('/home');await waitFor(()=>expect(container.querySelectorAll('.chapter-card')).toHaveLength(114));
 fireEvent.click(container.querySelector('.chapter-card[href="/chapter/112"]')!);
 await waitFor(()=>expect(container.querySelector('.bottom-player')).not.toBeNull());
 expect(container.querySelector<HTMLSelectElement>('.rbar-surah-select')?.value).toBe('112');expect(screen.queryByRole('alert')).toBeNull();expect(calls).toBe(1);
});

it.each(['en','fi','ar'])('localizes catalog recovery and navigation in %s without exposing the failure',async(language)=>{
 setLanguage(language);const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;
 media.fetcher.mockImplementation((url:string)=>url==='/data/chapters.json'?Promise.resolve(new Response('',{status:503})):original(url));
 const {container}=open();
 const retry=await screen.findByRole('button',{name:i18n.t('page_reader.retry')});
 expect(retry.closest('[role="alert"]')).not.toBeNull();
 expect(container.querySelector('.reader-bar .rbar-back')?.getAttribute('aria-label')).toBe(i18n.t('nav.home'));
 expect(container.textContent).not.toMatch(/503|HTTP|timed out/);
});

it('one Retry recovers simultaneous catalog and verse failures',async()=>{
 const media=installAyahMedia(),original=media.fetcher.getMockImplementation()!;let catalogs=0,verses=0;
 forgetJson('/data/verses/114.json');
 media.fetcher.mockImplementation((url:string)=>{
  if((url==='/data/chapters.json'&&++catalogs===1)||(url==='/data/verses/114.json'&&++verses===1))return Promise.resolve(new Response('',{status:503}));
  return original(url);
 });
 const {container}=open('/chapter/114?verse=2');
 fireEvent.click(await screen.findByRole('button',{name:'Retry'}));
 await waitFor(()=>expect(container.querySelectorAll('.verse-item')).toHaveLength(6));
 await waitFor(()=>expect(container.querySelector('.bottom-player')).not.toBeNull());
 expect(container.querySelector<HTMLSelectElement>('.rbar-verse-jump select')?.value).toBe('2');
 expect(catalogs).toBe(2);expect(verses).toBe(2);expect(screen.queryByRole('alert')).toBeNull();
});
