import {useRef,useState} from 'react';
import {afterEach,beforeEach,it,expect,vi} from 'vitest';
import {act,cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import TranslationPicker from '../components/TranslationPicker';
import ChapterVerse from '../components/ChapterVerse';
import VolumeControl from '../components/VolumeControl';
import CopyButton from '../components/CopyButton';
import {TRANSLATION_LANGUAGES} from '../types';
import {setLanguage} from '../i18n';
import en from '../i18n/en.json';
import fi from '../i18n/fi.json';
import ar from '../i18n/ar.json';
const texts:Record<string,string>={fi:'Finnish experimental verse','fi-legacy':'Finnish legacy verse',en:'English verse',unknown:'Other translation'};
function Comparison({initial=['fi','en']}:{initial?:string[]}){
 const [active,setActive]=useState(initial),activeRef=useRef<HTMLLIElement>(null);
 return <><TranslationPicker languages={TRANSLATION_LANGUAGES} active={active} onChange={setActive}/><ul><ChapterVerse verse={{id:1,number:1,key:'1:1',arabic:'بسم',translation:'English verse'}} active={false} activeWords={[]} playing={false} showArabic showTrans firstCode={active[0]} firstText={texts[active[0]]} secondCode={active[1]} secondText={texts[active[1]]??''} reflectionAvailable={false} showReflectionAction reflectionExpanded={false} reflectionLanguage="fi" activeRef={activeRef} onPlay={()=>{}} onReflection={()=>{}}/></ul></>;
}
beforeEach(()=>{localStorage.clear();setLanguage('en');Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:vi.fn().mockResolvedValue(undefined)}});});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();vi.useRealTimers();});
for(const [language,labels]of Object.entries({en,fi,ar})){
 it('swaps primary/secondary, labels editions and copies both texts in visible order in '+language,async()=>{
  setLanguage(language);const {container}=render(<Comparison/>);const primary=container.querySelector('[data-translation="primary"]')!;
  fireEvent.change(primary,{target:{value:'en'}});expect(screen.getByRole('checkbox')).toBeChecked();expect(container.querySelector('[data-translation="secondary"]')).toHaveValue('fi');
  expect([...container.querySelectorAll('.trans-lang-tag')].map(el=>el.textContent)).toEqual([TRANSLATION_LANGUAGES[2].label,TRANSLATION_LANGUAGES[0].label]);
  fireEvent.click(screen.getByRole('button',{name:labels.chapter.copy_translation}));await waitFor(()=>expect(navigator.clipboard.writeText).toHaveBeenLastCalledWith('English verse\nFinnish experimental verse'));
  fireEvent.change(primary,{target:{value:'fi-legacy'}});expect(screen.getByRole('checkbox')).toBeChecked();expect(container.querySelector('[data-translation="secondary"]')).toHaveValue('fi');
  expect([...container.querySelectorAll('.trans-lang-tag')].map(el=>el.textContent)).toEqual([TRANSLATION_LANGUAGES[1].label,TRANSLATION_LANGUAGES[0].label]);expect([...container.querySelectorAll('.verse-translation')].map(el=>el.getAttribute('lang'))).toEqual(['fi','fi']);
  fireEvent.click(screen.getByRole('button',{name:labels.chapter.copy_translation}));await waitFor(()=>expect(navigator.clipboard.writeText).toHaveBeenLastCalledWith('Finnish legacy verse\nFinnish experimental verse'));
  fireEvent.click(screen.getByRole('checkbox'));expect(container.querySelector('[data-translation="secondary"]')).toBeNull();expect(container.querySelectorAll('.verse-translation')).toHaveLength(1);expect(container.querySelector('.trans-lang-tag')).toBeNull();
 });
 it('copy success is announced politely without moving focus or changing the action name in '+language,async()=>{
  setLanguage(language);const {container}=render(<CopyButton text="Actual text" label={labels.chapter.copy_arabic} className="test-copy"/>);const button=screen.getByRole('button');button.focus();
  const region=container.querySelector('[aria-live="polite"]');expect(region).not.toBeNull();expect(region).toHaveTextContent('');fireEvent.click(button);
  await waitFor(()=>expect(screen.getByRole('status')).toHaveTextContent(labels.a11y.copy_succeeded));expect(button).toHaveFocus();expect(button).toHaveAccessibleName(labels.chapter.copy_arabic);expect(screen.getByRole('status')).toHaveAttribute('aria-atomic','true');expect(navigator.clipboard.writeText).toHaveBeenCalledWith('Actual text');
  vi.mocked(navigator.clipboard.writeText).mockRejectedValueOnce(Error('Denied'));fireEvent.click(button);await waitFor(()=>expect(screen.getByRole('status')).toHaveTextContent(labels.a11y.copy_failed));expect(button).toHaveFocus();expect(button).toHaveAccessibleName(labels.chapter.copy_arabic);
 });
 it('volume closes on focus leaving, keeps internal focus and only handles its own Escape in '+language,()=>{
  setLanguage(language);render(<><button>Before</button><VolumeControl/><button>After</button></>);const trigger=screen.getByRole('button',{name:labels.audio.volume});act(()=>trigger.focus());fireEvent.click(trigger);const slider=screen.getByRole('slider');act(()=>slider.focus());expect(screen.getByRole('slider')).toHaveFocus();
  const mute=screen.getByRole('button',{name:labels.audio.mute});act(()=>mute.focus());expect(screen.getByRole('slider')).toBeInTheDocument();const after=screen.getByRole('button',{name:'After'});act(()=>after.focus());expect(screen.queryByRole('slider')).toBeNull();expect(after).toHaveFocus();fireEvent.keyDown(after,{key:'Escape'});expect(after).toHaveFocus();
  act(()=>trigger.focus());fireEvent.click(trigger);act(()=>screen.getByRole('slider').focus());fireEvent.keyDown(screen.getByRole('slider'),{key:'ArrowRight'});expect(screen.queryByRole('slider')).not.toBeNull();fireEvent.keyDown(screen.getByRole('slider'),{key:'Escape'});expect(trigger).toHaveFocus();expect(screen.queryByRole('slider')).toBeNull();
  fireEvent.click(trigger);act(()=>screen.getByRole('button',{name:'Before'}).focus());expect(screen.queryByRole('slider')).toBeNull();expect(screen.getByRole('button',{name:'Before'})).toHaveFocus();
  act(()=>trigger.focus());const escape=fireEvent.keyDown(trigger,{key:'Escape'});expect(escape).toBe(true);fireEvent.click(trigger);fireEvent.blur(trigger,{relatedTarget:null});expect(screen.queryByRole('slider')).toBeNull();
 });
}
it('announces a repeated copy again and resets its feedback without extending an older request',async()=>{
 vi.useFakeTimers();let finish!:()=>void;vi.mocked(navigator.clipboard.writeText).mockResolvedValueOnce().mockImplementationOnce(()=>new Promise<void>(resolve=>{finish=resolve;}));render(<CopyButton text="Text" label="Copy" className="test-copy"/>);const button=screen.getByRole('button');
 await act(async()=>{fireEvent.click(button);});expect(screen.getByRole('status')).toHaveTextContent(/\S/);fireEvent.click(button);expect(screen.queryByRole('status')).toBeNull();await act(async()=>finish());expect(screen.getByRole('status')).toHaveTextContent(/\S/);act(()=>vi.advanceTimersByTime(2000));expect(screen.queryByRole('status')).toBeNull();
});
it('uses a supplied code only as fallback when edition metadata is unavailable',()=>{
 const {container}=render(<Comparison initial={['unknown','en']}/>);expect(container.querySelector('.trans-lang-tag')).toHaveTextContent('unknown');expect(container.querySelector('.verse-translation')).toHaveAttribute('lang','unknown');
});
it.each([false,true])('ignores an older clipboard result after a newer copy succeeds (old failure: %s)',async failure=>{
 vi.useFakeTimers();let finish!:()=>void;vi.mocked(navigator.clipboard.writeText).mockImplementationOnce(()=>new Promise<void>((resolve,reject)=>{finish=()=>failure?reject(Error('old denied')):resolve();}));
 render(<CopyButton text="Text" label="Copy" className="test-copy"/>);const button=screen.getByRole('button');fireEvent.click(button);await act(async()=>{fireEvent.click(button);});expect(button).toHaveTextContent('✓');await act(async()=>finish());expect(button).toHaveTextContent('✓');expect(screen.getByRole('status')).toHaveTextContent(en.a11y.copy_succeeded);expect(vi.getTimerCount()).toBe(1);
});
