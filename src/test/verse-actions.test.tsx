import {readFileSync} from 'node:fs';
import {afterEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen,waitFor} from '@testing-library/react';
import VerseActions,{ReflectionVerseActions} from '../components/VerseActions';
import VerseReflection from '../components/VerseReflection';
import {setLanguage} from '../i18n';
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();localStorage.clear();});
it('keeps Page reflection disabled for blank/missing JSON entries and enables real selected-language content',async()=>{
 setLanguage('en');vi.stubGlobal('fetch',vi.fn(async(url:string)=>new Response(JSON.stringify(url.includes('/fi/')?{'5':'  ','6':'Finnish content'}:{'5':'English content'}))));
 const onReflection=vi.fn(),props={arabic:'قُلْ',translation:'Text',onPlay:()=>{},onReflection};
 const {container,rerender}=render(<ReflectionVerseActions {...props} verseKey="73:5" reflectionLanguage="fi"/>);
 const button=()=>container.querySelector('.verse-reflect') as HTMLButtonElement;
 await waitFor(()=>expect(fetch).toHaveBeenCalled());expect(button().disabled).toBe(true);fireEvent.click(button());expect(onReflection).not.toHaveBeenCalled();
 rerender(<ReflectionVerseActions {...props} verseKey="73:6" reflectionLanguage="fi"/>);
 await waitFor(()=>expect(button().disabled).toBe(false));fireEvent.click(button());expect(onReflection).toHaveBeenCalledTimes(1);
 rerender(<ReflectionVerseActions {...props} verseKey="73:7" reflectionLanguage="fi"/>);expect(button().disabled).toBe(true);
 rerender(<ReflectionVerseActions {...props} verseKey="73:5" reflectionLanguage="en"/>);await waitFor(()=>expect(button().disabled).toBe(false));
});
it.each([['en','Copy Arabic','Copy translation'],['fi','Kopioi arabia','Kopioi käännös'],['ar','نسخ العربية','نسخ الترجمة']])('localizes copy tooltips and accessible names for %s',async(lang,arabicLabel,translationLabel)=>{
 setLanguage(lang);const writeText=vi.fn().mockResolvedValue(undefined);Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText}});
 const onPlay=vi.fn(),onReflection=vi.fn();const {container}=render(<VerseActions reflectionAvailable verseKey="112:1" arabic="قُلْ هُوَ ٱللَّهُ أَحَدٌ" translation="Displayed translation" onPlay={onPlay} onReflection={onReflection}/>);
 const arabic=container.querySelector('.copy-ar')!,translation=container.querySelector('.copy-trans')!;
 expect(arabic.getAttribute('aria-label')).toBe(arabicLabel);expect(arabic.getAttribute('title')).toBe(arabicLabel);expect(translation.getAttribute('title')).toBe(translationLabel);
 fireEvent.click(arabic);await waitFor(()=>expect(writeText).toHaveBeenCalledWith('قُلْ هُوَ ٱللَّهُ أَحَدٌ'));fireEvent.click(translation);await waitFor(()=>expect(writeText).toHaveBeenCalledWith('Displayed translation'));
 expect(container.querySelector('button[disabled]')).not.toBeNull();fireEvent.click(container.querySelector('.verse-play')!);expect(onPlay).toHaveBeenCalled();fireEvent.click(container.querySelector('button:nth-child(2)')!);expect(onReflection).toHaveBeenCalled();
});
it('expands translated reflection context inline and closes by its own Escape/Close controls',async()=>{
 setLanguage('en');vi.stubGlobal('fetch',vi.fn(async(url:string)=>new Response(JSON.stringify(url.includes('/reflections/')?(url.includes('/fi/')?{'1':'Suomenkielinen pohdinta'}:{'1':'English reflection'}):url.includes('/translations/')?[{number:1,text:'Finnish verse context'}]:JSON.parse(readFileSync('public/data/verses/1.json','utf8')).map((v:Record<string,unknown>)=>v.number===1?{...v,translation:'English verse context'}:v)))));
 const close=vi.fn();const {container,rerender}=render(<VerseReflection verseKey="1:1" arabic="بِسْمِ" onClose={close}/>);
 await screen.findByText('Suomenkielinen pohdinta');await screen.findByText('Finnish verse context');expect(screen.queryByRole('dialog')).toBeNull();expect(container.querySelector('.verse-details-arabic')).toBeNull();
 fireEvent.change(screen.getByRole('combobox'),{target:{value:'en'}});await screen.findByText('English reflection');await screen.findByText('English verse context');
 const region=container.querySelector('.verse-reflection-details')!;fireEvent.keyDown(region,{key:'a'});expect(close).not.toHaveBeenCalled();fireEvent.keyDown(region,{key:'Escape'});expect(close).toHaveBeenCalledTimes(1);
 fireEvent.click(region);expect(close).toHaveBeenCalledTimes(1);fireEvent.click(screen.getByRole('button',{name:'Close'}));expect(close).toHaveBeenCalledTimes(2);
 rerender(<VerseReflection verseKey="1:2" onClose={close}/>);expect(container.querySelector('.verse-details-text')).toBeNull();expect(container.querySelector('.reflection-empty')).toBeNull();fireEvent.click(screen.getByRole('button',{name:'Close'}));expect(close).toHaveBeenCalledTimes(3);
});
it('honors an existing English reflection preference and hides an unavailable translation copy',async()=>{
 setLanguage('en');localStorage.setItem('reflectionLang','en');vi.stubGlobal('fetch',vi.fn(async()=>new Response('{"1":"English"}')));
 const {container}=render(<><VerseActions verseKey="112:1" arabic="قُلْ" translation="" playing onPlay={()=>{}} onReflection={()=>{}}/><VerseReflection verseKey="1:1" arabic="بسم" onClose={()=>{}}/></>);expect(container.querySelector('.copy-trans')).toBeNull();expect((screen.getByRole('combobox') as HTMLSelectElement).value).toBe('en');
 await waitFor(()=>expect(container.querySelector('.verse-details-text')).not.toBeNull());
});

it('does not duplicate the already visible Finnish Legacy verse context',async()=>{setLanguage('en');vi.stubGlobal('fetch',vi.fn(async()=>new Response(JSON.stringify([{number:1,text:'Legacy verse context'}]))));const {container}=render(<VerseReflection verseKey="91:1" initialLanguage="fi" visibleTranslations={['fi-legacy']} onClose={()=>{}}/>);await waitFor(()=>expect(fetch).toHaveBeenCalledWith('/data/translations/fi-legacy/91.json',{signal:expect.any(AbortSignal)}));expect(container.querySelector('.verse-reflection-context')).toBeNull();});
