import {beforeEach,afterEach,it,expect,vi} from 'vitest';
import {act,cleanup,render,screen,fireEvent,waitFor} from '@testing-library/react';
import App from '../App';
import {setLanguage} from '../i18n';
import {installAyahMedia} from './ayah-test-fixtures';
import en from '../i18n/en.json';
import fi from '../i18n/fi.json';
import ar from '../i18n/ar.json';
let media:ReturnType<typeof installAyahMedia>;
beforeEach(()=>{localStorage.clear();media=installAyahMedia();vi.stubGlobal('matchMedia',()=>({matches:false,addEventListener(){},removeEventListener(){}}));vi.stubGlobal('ResizeObserver',class{observe(){}disconnect(){}});vi.spyOn(window,'scrollBy').mockImplementation(()=>{});Element.prototype.scrollIntoView=vi.fn();});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();window.history.replaceState(null,'','/');});
for(const [language,labels]of Object.entries({en,fi,ar})){
 for(const hash of ['', '#/'])it('root '+JSON.stringify(hash)+' opens Surah 1 without autoplay or saved-position redirect in '+language,async()=>{
  setLanguage(language);localStorage.setItem('readingPosition',JSON.stringify({schemaVersion:1,mode:'page',chapter:113,verse:3,page:604}));window.history.replaceState(null,'','/'+hash);const {container}=render(<App/>);
  await waitFor(()=>expect(container.querySelectorAll('.verse-item')).toHaveLength(7));expect(location.hash).toBe('#/chapter/1');expect(container.querySelector('.home-page')).toBeNull();expect(container.querySelector('.app-footer')).toBeNull();expect(media.play).not.toHaveBeenCalled();
 });
 for(const mode of ['chapter','page'])it(mode+' header Home opens the landing index and stops active media in '+language,async()=>{
  setLanguage(language);window.history.replaceState(null,'','/#/'+(mode==='chapter'?'chapter/1':'page/1'));const {container}=render(<App/>);
  const button=await waitFor(()=>{const b=container.querySelector(mode==='chapter'?'.bp-btn-main':'.page-play-button') as HTMLButtonElement;expect(b).toBeEnabled();return b;});fireEvent.click(button);const audio=container.querySelector('audio')!;await waitFor(()=>expect(audio.src).toContain('001001'));act(()=>media.metadata(audio));await waitFor(()=>expect(media.play).toHaveBeenCalled());
  const home=screen.getByRole('link',{name:labels.nav.home});expect(home).toHaveAttribute('href','#/home');expect(home.querySelector('svg')).toHaveAttribute('aria-hidden','true');fireEvent.click(home);
  await waitFor(()=>expect(container.querySelectorAll('.chapter-card')).toHaveLength(114));expect(location.hash).toBe('#/home');expect(container.querySelector('audio')).toBeNull();expect(audio.paused).toBe(true);expect(container.querySelector('.home-primary')).not.toBeNull();
 });
}
