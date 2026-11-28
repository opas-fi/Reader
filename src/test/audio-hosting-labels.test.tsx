import AudioSourceBadge from '../components/AudioSourceBadge';
import {isHostedAudio} from '../utils/audioHosting';
import PageReader from '../pages/PageReader';
import {beforeEach,afterEach,expect,it,vi} from 'vitest';
import {cleanup,render,fireEvent,waitFor,screen,act} from '@testing-library/react';
import {MemoryRouter,Routes,Route} from 'react-router-dom';
import ChapterPage from '../pages/ChapterPage';
import {setLanguage} from '../i18n';
import {installAyahMedia} from './ayah-test-fixtures';
import en from '../i18n/en.json';import fi from '../i18n/fi.json';import ar from '../i18n/ar.json';
let media:ReturnType<typeof installAyahMedia>;
beforeEach(()=>{localStorage.clear();media=installAyahMedia();const fetcher=media.fetcher.getMockImplementation()!;media.fetcher.mockImplementation(async(url:string)=>url==='/ayah-audio-manifest.json'?new Response(JSON.stringify({'7/112:2':{url:'/audio/ayah/7/112002.mp3',providerUrl:'https://verses.quran.com/Alafasy/mp3/112002.mp3'}})):fetcher(url));vi.stubGlobal('ResizeObserver',class{observe(){}disconnect(){}});Element.prototype.scrollIntoView=vi.fn();vi.spyOn(window,'scrollBy').mockImplementation(()=>{});});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();localStorage.clear();});
for(const [language,labels,hosted,external] of [['en',en,'Hosted here','External source'],['fi',fi,'Tällä palvelimella','Ulkoinen lähde'],['ar',ar,'على هذا الخادم','مصدر خارجي']] as const)it('describes hosting without offline claims and updates reciter source in '+language,async()=>{
 setLanguage(language);const {container}=render(<MemoryRouter initialEntries={['/chapter/112?verse=2']}><Routes><Route path="/chapter/:id" element={<ChapterPage/>}/></Routes></MemoryRouter>);
 await waitFor(()=>expect(container.querySelectorAll('.verse-item')).toHaveLength(4));const reciter=()=>screen.getByRole('button',{name:labels.settings.reciter});fireEvent.click(reciter());await waitFor(()=>expect(container.querySelector('.audio-badge')?.textContent).toBe(hosted));expect(container.querySelector('.audio-badge')!.getAttribute('title')).toBe(labels.settings.local_audio);
 fireEvent.click(container.querySelector('.bp-btn-main')!);const audio=container.querySelector('audio')!;await waitFor(()=>expect(audio.getAttribute('src')).toBe('/audio/ayah/7/112002.mp3'));act(()=>media.metadata(audio));
 fireEvent.change(screen.getByRole('combobox',{name:labels.settings.reciter}),{target:{value:'3'}});fireEvent.click(reciter());await waitFor(()=>expect(container.querySelector('.audio-badge')?.textContent).toBe(external));expect(container.querySelector('.audio-badge')!.getAttribute('title')).toBe(labels.settings.cdn_audio);
 fireEvent.click(container.querySelector('.bp-btn-main')!);await waitFor(()=>expect(audio.src).toContain('https://verses.quran.com/Sudais/mp3/112002.mp3'));
});

it('classifies exact origins, including absolute same-host and network-path provider URLs, and omits an unknown source',()=>{
 setLanguage('en');const {container,rerender}=render(<AudioSourceBadge source=""/>);expect(container.querySelector('.audio-badge')).toBeNull();expect(isHostedAudio('')).toBe(false);
 for(const source of ['/audio/ayah/7/112002.mp3',location.origin+'/audio/ayah/7/112002.mp3']){rerender(<AudioSourceBadge source={source}/>);expect(container.textContent).toBe('Hosted here');}
 for(const source of ['https://verses.quran.com/Alafasy/mp3/112002.mp3','//verses.quran.com/Alafasy/mp3/112002.mp3']){rerender(<AudioSourceBadge source={source}/>);expect(container.textContent).toBe('External source');}
});
it('shows the same hosting label in mobile Chapter settings and Page settings using the actual active recording',async()=>{
 setLanguage('en');const chapter=render(<MemoryRouter initialEntries={['/chapter/112?verse=2']}><Routes><Route path="/chapter/:id" element={<ChapterPage/>}/></Routes></MemoryRouter>);await waitFor(()=>expect(chapter.container.querySelectorAll('.verse-item')).toHaveLength(4));fireEvent.click(screen.getByRole('button',{name:'Reader settings'}));await waitFor(()=>expect(screen.getByRole('dialog').querySelector('.audio-badge')?.textContent).toBe('Hosted here'));chapter.unmount();
 const page=render(<MemoryRouter initialEntries={['/page/604']}><Routes><Route path="/page/:number" element={<PageReader/>}/></Routes></MemoryRouter>);await waitFor(()=>expect(page.container.querySelectorAll('[data-verse]')).toHaveLength(15));expect(page.container.querySelector('.audio-badge')).toBeNull();fireEvent.click(screen.getByRole('button',{name:'Actions for verse 112:2'}));fireEvent.click(page.container.querySelector('.page-verse-actions .verse-play')!);await waitFor(()=>expect(page.container.querySelector('.audio-badge')?.textContent).toBe('Hosted here'));fireEvent.ended(page.container.querySelector('audio')!);await waitFor(()=>expect(page.container.querySelector('.audio-badge')?.textContent).toBe('Hosted here'));
});
