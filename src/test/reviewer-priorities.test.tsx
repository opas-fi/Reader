import {beforeEach,afterEach,it,expect,vi} from 'vitest';
import {render,screen,fireEvent,waitFor,cleanup,act,within} from '@testing-library/react';
import {MemoryRouter,Routes,Route} from 'react-router-dom';
import {filterChapters} from '../utils/filterChapters';
import {setLanguage} from '../i18n';
import App from '../App';
import ChapterPage from '../pages/ChapterPage';
import PageReader from '../pages/PageReader';
import {installAyahMedia} from './ayah-test-fixtures';
import en from '../i18n/en.json';
import fi from '../i18n/fi.json';
import ar from '../i18n/ar.json';
const languages={en,fi,ar};
let media:ReturnType<typeof installAyahMedia>;
beforeEach(()=>{localStorage.clear();setLanguage('en');media=installAyahMedia();Element.prototype.scrollIntoView=vi.fn();vi.spyOn(window,'scrollBy').mockImplementation(()=>{});vi.stubGlobal('ResizeObserver',class{observe(){}disconnect(){}});vi.stubGlobal('matchMedia',vi.fn(()=>({matches:false,addEventListener(){},removeEventListener(){}})));});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();window.history.replaceState(null,'','/');});

const chapters=[{id:2,nameSimple:'Al-Baqarah',nameArabic:'البَقَرَة',translatedName:'Lehmän suura'},{id:114,nameSimple:'An-Nas',nameArabic:'النَّاس',translatedName:'Ihmisten suura'}];
it.each([['٢',2],['۲',2],[' ٢ ',2],['١١٤',114],['۱۱۴',114],['اَلْبَقَرَةُ',2],['البقرة',2],['النّاس',114]] as const)('normalizes Arabic search %s without modifying names',(query,id)=>{
 const before=JSON.stringify(chapters);expect(filterChapters(chapters,query).map(c=>c.id)).toEqual([id]);expect(JSON.stringify(chapters)).toBe(before);
});
it('does not broaden mark-only queries, conflate Arabic letters or remove Finnish accents',()=>{
 for(const query of ['َُ','ـ','الناسخ','02','0','١١٥','lehman'])expect(filterChapters(chapters,query)).toEqual([]);
 expect(filterChapters(chapters,'Lehmän')).toEqual([chapters[0]]);expect(filterChapters(chapters,'')).toBe(chapters);expect(filterChapters(chapters,'Al Baqarah')).toEqual([chapters[0]]);
});

for(const [language,labels]of Object.entries(languages)){
 it('unknown route has localized main heading and index recovery in '+language,async()=>{
  const path=language==='en'?'/chapter/1/extra':language==='fi'?'/page/1/extra':'/mistyped-link';
  setLanguage(language);window.history.replaceState(null,'','/#'+path);render(<App/>);
  const main=await screen.findByRole('main');expect(within(main).getByRole('heading',{level:1}).textContent).toBeTruthy();
  const home=within(main).getByRole('link');expect(home).toHaveAttribute('href','#/home');expect(home.textContent).not.toBe('');
  expect(document.querySelector('.app')).toHaveClass('home-app');
  fireEvent.click(screen.getByRole('link',{name:labels.a11y.skip_to_content}));expect(main).toHaveFocus();expect(location.hash).toBe('#'+path);
  fireEvent.click(home);await waitFor(()=>expect(document.querySelectorAll('.chapter-card')).toHaveLength(114));
 });
 for(const mode of ['chapter','page'])for(const reciter of [3,7])it(mode+' recovery announces failed verse and retries reciter '+reciter+' in '+language,async()=>{
  setLanguage(language);localStorage.setItem('reciterId',String(reciter));
  const {container}=render(<MemoryRouter initialEntries={[mode==='chapter'?'/chapter/1?verse=3':'/page/1']}><Routes><Route path="/chapter/:id" element={<ChapterPage/>}/><Route path="/page/:number" element={<PageReader/>}/></Routes></MemoryRouter>);
  if(mode==='page'){
   await waitFor(()=>expect(container.querySelector('[data-verse="1:3"]')).not.toBeNull());fireEvent.click(container.querySelector('[data-verse="1:3"] button')!);
   fireEvent.click(within(container.querySelector('.page-verse-actions') as HTMLElement).getByRole('button',{name:labels.verse.play.replace('{{verse}}','1:3')}));
  }else{await waitFor(()=>expect(container.querySelector('.bp-btn-main')).toBeEnabled());fireEvent.click(container.querySelector('.bp-btn-main')!);}
  const audio=container.querySelector('audio')!;await waitFor(()=>expect(audio.src).toContain((reciter===3?'Sudais':'Alafasy')+'/mp3/001003.mp3'));const source=audio.src;act(()=>media.metadata(audio));await waitFor(()=>expect(media.play).toHaveBeenCalled());fireEvent.error(audio);
  const alert=await screen.findByRole('alert');expect(alert).toHaveTextContent('1:3');expect(alert).not.toHaveTextContent(/HTTP|Error:|https?:\/\//);
  fireEvent.click(within(alert).getByRole('button',{name:labels.page_reader.retry}));await waitFor(()=>expect(screen.queryByRole('alert')).not.toBeInTheDocument());
  await waitFor(()=>expect(audio.src).toBe(source));act(()=>media.metadata(audio));await waitFor(()=>expect(container.querySelector(mode==='chapter'?'.bp-btn-main':'.page-play-button')).toHaveAttribute('aria-label',labels.chapter.pause));
  if(mode==='page'){fireEvent.ended(audio);await waitFor(()=>expect(container.querySelector('.page-play-button')).toHaveAttribute('aria-label',labels.chapter.listen));expect(audio.src).toBe(source);}
 });
}
