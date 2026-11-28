import {forgetJson} from '../hooks/useJsonResource';
import {afterEach,beforeEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor,within} from '@testing-library/react';
import {MemoryRouter,Routes,Route} from 'react-router-dom';
import ChapterPage from '../pages/ChapterPage';
import PageReader from '../pages/PageReader';
import {setLanguage} from '../i18n';
import {installAyahMedia} from './ayah-test-fixtures';
import en from '../i18n/en.json';
import fi from '../i18n/fi.json';
import ar from '../i18n/ar.json';
beforeEach(()=>{localStorage.clear();const media=installAyahMedia(),fetcher=media.fetcher.getMockImplementation()!;forgetJson('/data/reflections/fi/112.json');media.fetcher.mockImplementation(async(input:string)=>input==='/data/reflections/fi/112.json'?new Response(JSON.stringify({'1':'Pohdinta testissä.'})):fetcher(input));vi.stubGlobal('ResizeObserver',class{observe(){}disconnect(){}});vi.spyOn(window,'scrollBy').mockImplementation(()=>{});Element.prototype.scrollIntoView=vi.fn();});
afterEach(()=>{cleanup();forgetJson('/data/reflections/fi/112.json');vi.restoreAllMocks();vi.unstubAllGlobals();localStorage.clear();});
// Attribute and control-language assertions use a complete four-verse Surah, not a 286-verse rendering stress fixture.
for(const [language,labels] of Object.entries({en,fi,ar})){
 it('Chapter content language and symbol names remain independent of '+language+' UI',async()=>{
  setLanguage(language);localStorage.setItem('activeTranslations','["fi-legacy","en"]');localStorage.setItem('reflectionLang','fi');
  const {container}=render(<MemoryRouter initialEntries={['/chapter/112']}><Routes><Route path="/chapter/:id" element={<ChapterPage/>}/></Routes></MemoryRouter>);
  await waitFor(()=>expect(container.querySelector('#v1 .verse-translation')?.textContent).toBeTruthy());
  const translations=container.querySelectorAll('#v1 .verse-translation');expect(translations[0].getAttribute('lang')).toBe('fi');expect(translations[1].getAttribute('lang')).toBe('en');expect(container.querySelector('#v1 .verse-arabic')!.getAttribute('lang')).toBe('ar');
  await waitFor(()=>expect(container.querySelector('.verse-reflection-text')).not.toBeNull());expect(container.querySelector('.verse-reflection-text')!.getAttribute('lang')).toBe('fi');
  const footer=within(container.querySelector('.bottom-player') as HTMLElement);expect(footer.getByRole('link',{name:labels.audio.previous_surah}).getAttribute('href')).toBe('/chapter/111');expect(footer.getByRole('link',{name:labels.audio.next_surah}).getAttribute('href')).toBe('/chapter/113');
  expect(footer.getByRole('button',{name:labels.audio.play_from_start}).getAttribute('aria-label')).toBe(labels.audio.play_from_start);expect(container.querySelector('.bp-top')!.getAttribute('aria-label')).toBe(labels.audio.scroll_to_controls);
  expect(container.querySelector('#v1 .copy-ar')!.getAttribute('aria-label')).toBe(labels.chapter.copy_arabic);expect(container.querySelector('#v1 .copy-trans')!.getAttribute('aria-label')).toBe(labels.chapter.copy_translation);
 });
 it('Page content maps legacy Finnish to fi while actions retain '+language+' UI language',async()=>{
  setLanguage(language);const {container}=render(<MemoryRouter initialEntries={['/page/1']}><Routes><Route path="/page/:number" element={<PageReader/>}/></Routes></MemoryRouter>);
  await waitFor(()=>expect(container.querySelectorAll('[data-verse]')).toHaveLength(7));expect(container.querySelector('.mushaf-verses')!.getAttribute('lang')).toBe('ar');expect(container.querySelector('.mushaf-verse-number')!.getAttribute('lang')).toBe(language);
  fireEvent.click(screen.getByRole('button',{name:labels.chapter.translation}));const select=screen.getByRole('combobox',{name:labels.chapter.translation});
  for(const [code,contentLanguage] of [['fi-legacy','fi'],['en','en'],['fi','fi']]){fireEvent.change(select,{target:{value:code}});await waitFor(()=>expect(container.querySelector('.mushaf-verses')!.getAttribute('lang')).toBe(contentLanguage));}
 });
}
