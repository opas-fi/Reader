import {forgetJson} from '../hooks/useJsonResource';
import {beforeEach,afterEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor,act,within} from '@testing-library/react';
import {MemoryRouter,Routes,Route} from 'react-router-dom';
import ChapterPage from '../pages/ChapterPage';
import PageReader from '../pages/PageReader';
import {setLanguage} from '../i18n';
import {installAyahMedia} from './ayah-test-fixtures';
import versesOne from '../../public/data/verses/1.json';
import finnishOne from '../../public/data/translations/fi/1.json';
let media:ReturnType<typeof installAyahMedia>;
let reflectionOverride:string|undefined;
beforeEach(()=>{localStorage.clear();setLanguage('en');media=installAyahMedia();vi.spyOn(window,'scrollBy').mockImplementation(()=>{});Element.prototype.scrollIntoView=vi.fn();vi.stubGlobal('ResizeObserver',class{observe(){}disconnect(){}});Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:vi.fn().mockResolvedValue(undefined)}});});
afterEach(()=>{cleanup();if(reflectionOverride){forgetJson(reflectionOverride);reflectionOverride=undefined;}vi.restoreAllMocks();vi.unstubAllGlobals();});
function open(path:string){return render(<MemoryRouter initialEntries={[path]}><Routes><Route path="/chapter/:id" element={<ChapterPage/>}/><Route path="/page/:number" element={<PageReader/>}/></Routes></MemoryRouter>);}
it('disables missing/blank reflection actions without inserting inline placeholders',async()=>{
 localStorage.setItem('reflectionLang','fi');setLanguage('fi');
 // Availability depends on content, not chapter length; use the complete seven-verse Surah.
 reflectionOverride='/data/reflections/fi/1.json';forgetJson(reflectionOverride);
 const fetcher=media.fetcher.getMockImplementation()!;
 media.fetcher.mockImplementation(async(input:string)=>input===reflectionOverride?new Response(JSON.stringify({'1':'   ','2':'Available reflection'})):fetcher(input));
 const {container}=open('/chapter/1');
 await waitFor(()=>expect(container.querySelector('#v2 .verse-reflection-text')?.textContent).toBe('Available reflection'));
 expect(container.querySelector('.verse-reflect')).toBeNull();const header=within(container.querySelector('.reader-bar') as HTMLElement);fireEvent.click(header.getByRole('button',{name:'Pohdinta'}));fireEvent.click(header.getByRole('switch'));fireEvent.click(header.getByRole('button',{name:'Pohdinta'}));
 const missing=container.querySelector('#v1 .verse-reflect') as HTMLButtonElement;
 expect(missing.disabled).toBe(true);fireEvent.click(missing);expect(container.querySelector('.verse-reflection-details')).toBeNull();
 expect((container.querySelector('#v3 .verse-reflect') as HTMLButtonElement).disabled).toBe(true);
 expect((container.querySelector('#v2 .verse-reflect') as HTMLButtonElement).disabled).toBe(false);
 expect(container.querySelector('#v1 .verse-reflection-row')).toBeNull();expect(container.querySelector('.reflection-empty')).toBeNull();
 expect(container.querySelector('#v1 .copy-reflection')).toBeNull();
 expect(container.querySelector('#v1 .verse-translation')).not.toBeNull();
 expect(document.documentElement.style.getPropertyValue('--trans-font-size')).toBe('1.25rem');
 fireEvent.click(container.querySelector('#v2 .verse-reflect')!);
 await waitFor(()=>expect((container.querySelector('.verse-reflection-details') as HTMLElement).querySelector('.verse-details-text')?.textContent).toBe('Available reflection'));
 fireEvent.click(within(container.querySelector('.verse-reflection-details') as HTMLElement).getByRole('button',{name:'Sulje'}));expect(container.querySelector('.verse-reflection-details')).toBeNull();
});
it.each(['chapter','page'])('opens available English content in %s mode and closes the verse panel',async(mode)=>{
 localStorage.setItem('reflectionPreferredLang','en');const {container}=open(`/${mode}/1`);
 if(mode==='page'){
  await waitFor(()=>expect(container.querySelectorAll('[data-verse]')).toHaveLength(7));
  fireEvent.click(screen.getByRole('button',{name:'Actions for verse 1:1'}));
 }
 await waitFor(()=>expect((container.querySelector('.verse-reflect') as HTMLButtonElement)?.disabled).toBe(false));
 fireEvent.click(container.querySelector('.verse-reflect')!);
 await waitFor(()=>expect((container.querySelector('.verse-reflection-details') as HTMLElement).querySelector('.verse-details-text')?.textContent).toBeTruthy());
 expect(((container.querySelector('.verse-reflection-details') as HTMLElement).querySelector('select') as HTMLSelectElement).value).toBe('en');
 fireEvent.click(within((container.querySelector('.verse-reflection-details') as HTMLElement)).getByRole('button',{name:'Close'}));expect(container.querySelector('.verse-reflection-details')).toBeNull();
});
it('plays one verse, pauses it and opens only its reflection, with Tafsir disabled',async()=>{
 const {container}=open('/chapter/112');await waitFor(()=>expect(container.querySelectorAll('.verse-item')).toHaveLength(4));const row=container.querySelector('#v2')!,audio=container.querySelector('audio')!;
 fireEvent.click(row.querySelector('.verse-play')!);await waitFor(()=>expect(audio.src).toContain('112002'));act(()=>media.metadata(audio));await waitFor(()=>expect(row.querySelector('.verse-play')?.textContent).toBe('Ⅱ'));fireEvent.click(row.querySelector('.verse-play')!);expect(audio.paused).toBe(true);
 const loads=media.load.mock.calls.length;fireEvent.click(row.querySelector('.verse-play')!);await waitFor(()=>expect(row.querySelector('.verse-play')?.textContent).toBe('Ⅱ'));expect(media.load).toHaveBeenCalledTimes(loads);await waitFor(()=>expect(row.querySelector('.verse-play')?.textContent).toBe('Ⅱ'));fireEvent.ended(audio);await waitFor(()=>expect(container.querySelector('.verse-active')).toBeNull());expect(audio.src).toContain('112002');
 expect(row.querySelector('.verse-actions button:disabled')).not.toBeNull();const reflect=within(row as HTMLElement).getByRole('button',{name:'Reflection for verse 112:2'});expect(reflect.hasAttribute('disabled')).toBe(true);fireEvent.click(reflect);expect(container.querySelector('.verse-reflection-details')).toBeNull();
});
it('changes the selected source while playing instead of seeking a chapter timeline',async()=>{
 const {container}=open('/chapter/1?verse=3');await waitFor(()=>expect(container.querySelector('.bp-btn-main')?.hasAttribute('disabled')).toBe(false));const audio=container.querySelector('audio')!;fireEvent.click(container.querySelector('.bp-btn-main')!);await waitFor(()=>expect(audio.src).toContain('001003'));act(()=>media.metadata(audio));await waitFor(()=>expect(container.querySelector('.bp-btn-main')?.className).toContain('playing'));
 fireEvent.change(container.querySelector('.rbar-verse-jump select')!,{target:{value:'4'}});await waitFor(()=>expect(audio.src).toContain('001004'));expect(audio.currentTime).toBe(0);
});
it('retains Finnish plus English as the second translation and copies both displayed texts',async()=>{
 localStorage.setItem('activeTranslations','["fi","en"]');const {container}=open('/chapter/1');await waitFor(()=>expect(container.querySelectorAll('.verse-translation.multi')).toHaveLength(14));const row=container.querySelector('#v1')!;expect(row.querySelectorAll('.verse-translation')[1].textContent).toContain(versesOne[0].translation);fireEvent.click(row.querySelector('.copy-trans')!);await waitFor(()=>expect(navigator.clipboard.writeText).toHaveBeenCalledWith(finnishOne[0].text+'\n'+versesOne[0].translation));
});
it('opens Page verse tools without adding a footer row, supports reflection/copy, then closes them',async()=>{
 const {container}=open('/page/1');await waitFor(()=>expect(container.querySelectorAll('[data-verse]')).toHaveLength(7));expect(container.querySelector('.page-verse-actions')).toBeNull();fireEvent.click(screen.getByRole('button',{name:'Actions for verse 1:3'}));const tools=screen.getByRole('region',{name:'Actions for verse 1:3'});expect(container.querySelector('.page-reader-bottom .page-play-button')).not.toBeNull();
 fireEvent.click(tools.querySelector('.verse-play')!);const audio=container.querySelector('audio')!;await waitFor(()=>expect(audio.src).toContain('001003'));act(()=>media.metadata(audio));fireEvent.click(tools.querySelector('.copy-ar')!);await waitFor(()=>expect(navigator.clipboard.writeText).toHaveBeenCalled());
 fireEvent.click(within(tools).getByRole('button',{name:'Reflection for verse 1:3'}));await waitFor(()=>expect((container.querySelector('.verse-reflection-details') as HTMLElement).querySelector('.verse-details-text')).not.toBeNull());fireEvent.keyDown(container.querySelector('.verse-reflection-details')!,{key:'Escape'});expect(container.querySelector('.verse-reflection-details')).toBeNull();fireEvent.click(screen.getByRole('button',{name:'Actions for verse 1:3'}));fireEvent.click(within(screen.getByRole('region',{name:'Actions for verse 1:3'})).getByRole('button',{name:'Close'}));expect(container.querySelector('.page-verse-actions')).toBeNull();
 fireEvent.click(screen.getByRole('button',{name:'Translation'}));await waitFor(()=>expect(container.querySelector('.mushaf-verses')?.getAttribute('lang')).toBe('fi'));fireEvent.click(screen.getByRole('button',{name:'Actions for verse 1:1'}));expect(screen.getByRole('region').querySelector('.copy-trans')).not.toBeNull();
 fireEvent.change(screen.getByRole('combobox',{name:'Reciter'}),{target:{value:'3'}});expect(localStorage.getItem('reciterId')).toBe('3');
});


it('supplies translated verse context when reader translations are hidden',async()=>{
 localStorage.setItem('showTrans','false');const {container}=open('/chapter/1');
 await waitFor(()=>expect((container.querySelector('.verse-reflect') as HTMLButtonElement)?.disabled).toBe(false));
 fireEvent.click(container.querySelector('.verse-reflect')!);
 await waitFor(()=>expect(container.querySelector('.verse-reflection-context')?.textContent).toBe(finnishOne[0].text));
 expect(container.querySelector('#v1 .verse-trans-col')).toBeNull();
});

it.each(['chapter','page'])('toggles the same reflection off and on in %s mode',async mode=>{
 const {container}=open('/'+mode+'/1');if(mode==='page'){await waitFor(()=>expect(container.querySelectorAll('[data-verse]')).toHaveLength(7));fireEvent.click(screen.getByRole('button',{name:'Actions for verse 1:1'}));}
 const button=()=>container.querySelector('.verse-reflect') as HTMLButtonElement;
 await waitFor(()=>expect(button()?.disabled).toBe(false));fireEvent.click(button());await waitFor(()=>expect(container.querySelector('.verse-reflection-details')).not.toBeNull());expect(button().getAttribute('aria-expanded')).toBe('true');
 fireEvent.click(button());expect(container.querySelector('.verse-reflection-details')).toBeNull();expect(button().getAttribute('aria-expanded')).toBe('false');
 fireEvent.click(button());await waitFor(()=>expect(container.querySelector('.verse-details-text')).not.toBeNull());
});

it.each(['en','fi','ar'])('Page actions announce actual single/continuous playback and selection in %s',async language=>{
 setLanguage(language);const {container}=open('/page/1');await waitFor(()=>expect(container.querySelectorAll('[data-verse]')).toHaveLength(7));
 const choose=(key:string)=>fireEvent.click(container.querySelector('[data-verse="'+key+'"] button')!);
 choose('1:3');const button=()=>container.querySelector('.page-verse-actions .verse-play')!;fireEvent.click(button());const audio=container.querySelector('audio')!;
 await waitFor(()=>expect(audio.src).toContain('001003'));act(()=>media.metadata(audio));await waitFor(()=>expect(button().textContent).toBe('Ⅱ'));
 expect(button().getAttribute('aria-label')).toBe(container.querySelector('.page-play-button')!.getAttribute('aria-label'));
 fireEvent.click(button());expect(button().textContent).toBe('▶');expect(audio.paused).toBe(true);
 fireEvent.click(button());await waitFor(()=>expect(button().textContent).toBe('Ⅱ'));fireEvent.ended(audio);await waitFor(()=>expect(button().textContent).toBe('▶'));
 choose('1:1');fireEvent.click(container.querySelector('.page-play-button')!);await waitFor(()=>expect(audio.src).toContain('001001'));act(()=>media.metadata(audio));await waitFor(()=>expect(button().textContent).toBe('Ⅱ'));
 choose('1:2');expect(button().textContent).toBe('▶');choose('1:1');expect(button().textContent).toBe('Ⅱ');fireEvent.ended(audio);await waitFor(()=>expect(audio.src).toContain('001002'));act(()=>media.metadata(audio));choose('1:2');await waitFor(()=>expect(button().textContent).toBe('Ⅱ'));
 fireEvent.change(screen.getByRole('combobox',{name:language==='en'?'Reciter':language==='fi'?'Lausuja':'القارئ'}),{target:{value:'3'}});
 await waitFor(()=>expect(button().textContent).toBe('▶'));
});
it('Page actions show Pause for the target verse during Basmala and return to Play after it stops',async()=>{
 const {container}=open('/page/604');await waitFor(()=>expect(container.querySelectorAll('[data-verse]')).toHaveLength(15));fireEvent.click(container.querySelector('[data-verse="114:1"] button')!);
 const button=()=>container.querySelector('.page-verse-actions .verse-play')!;const audio=container.querySelector('audio')!;fireEvent.click(button());await waitFor(()=>expect(audio.src).toContain('001001'));act(()=>media.metadata(audio));await waitFor(()=>expect(button().textContent).toBe('Ⅱ'));
 audio.currentTime=.2;fireEvent.timeUpdate(audio);expect(button().textContent).toBe('Ⅱ');fireEvent.click(button());expect(button().textContent).toBe('▶');fireEvent.click(button());await waitFor(()=>expect(button().textContent).toBe('Ⅱ'));
 fireEvent.ended(audio);await waitFor(()=>expect(audio.src).toContain('114001'));act(()=>media.metadata(audio));await waitFor(()=>expect(button().textContent).toBe('Ⅱ'));fireEvent.ended(audio);await waitFor(()=>expect(button().textContent).toBe('▶'));
});

it.each(['999','0','oops'])('falls back to verse one for an unavailable Chapter link verse %s',async verse=>{
 forgetJson('/data/verses/112.json');
 const {container}=open('/chapter/112?verse='+verse);await waitFor(()=>expect(container.querySelector('.bp-btn-main')?.hasAttribute('disabled')).toBe(false));expect((container.querySelector('.rbar-verse-jump select') as HTMLSelectElement).value).toBe('1');await act(async()=>{fireEvent.click(container.querySelector('.bp-btn-main')!);});await waitFor(()=>expect(container.querySelector('audio')!.src).toContain('001001.mp3'));
});
