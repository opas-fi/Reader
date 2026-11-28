import {beforeEach,afterEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import ChapterSettingsSheet from '../components/ChapterSettingsSheet';
import {setLanguage} from '../i18n';
beforeEach(()=>{localStorage.clear();setLanguage('en');});
afterEach(()=>{cleanup();localStorage.clear();vi.restoreAllMocks();document.body.replaceChildren();});
function props(){return {chapterId:1,selectedVerse:3,activeTranslations:['fi'],onTranslations:vi.fn(),reflectionLang:'none',hasAnyReflections:false,onReflection:vi.fn(),reciterId:7,onReciter:vi.fn(),actualAudioSource:'',assignedSource:'',preferences:<button>Preference slot</button>,isDark:false,onClose:vi.fn()};}
it('delegates preference and source choices while preserving modal focus ownership and cleanup',()=>{
 const trigger=document.createElement('button');trigger.textContent='Trigger';document.body.append(trigger);trigger.focus();const options=props(),{container,unmount}=render(<MemoryRouter><ChapterSettingsSheet {...options}/></MemoryRouter>);expect(document.activeElement).toBe(screen.getByRole('button',{name:'Close'}));expect(screen.getByRole('dialog')).toBeTruthy();expect(screen.getByText('Preference slot')).toBeTruthy();expect(screen.getByText('No reflection available')).toBeTruthy();
 fireEvent.change(container.querySelector('select[data-translation="primary"]')!,{target:{value:'en'}});expect(options.onTranslations).toHaveBeenCalledWith(['en']);fireEvent.click(screen.getByRole('switch'));expect(options.onReflection).toHaveBeenCalledWith('fi');
 fireEvent.change(screen.getByRole('combobox',{name:'Reciter'}),{target:{value:'3'}});expect(options.onReciter).toHaveBeenCalledWith(3);expect(options.onClose).toHaveBeenCalledTimes(1);fireEvent.click(container.querySelector('.mobile-sheet-overlay')!);fireEvent.click(screen.getByRole('button',{name:'Close'}));fireEvent.keyDown(document,{key:'Escape'});expect(options.onClose).toHaveBeenCalledTimes(4);
 fireEvent.change(screen.getByRole('combobox',{name:'Language'}),{target:{value:'fi'}});expect(document.documentElement.lang).toBe('fi');unmount();expect(document.activeElement).toBe(trigger);options.onClose.mockClear();fireEvent.keyDown(document,{key:'Escape'});expect(options.onClose).not.toHaveBeenCalled();
});
it('keeps theme actions localized, closes when no parent theme action exists and shows hosted-source details',()=>{
 const options=props(),toggle=vi.fn();const {rerender}=render(<MemoryRouter><ChapterSettingsSheet {...options}/></MemoryRouter>);fireEvent.click(screen.getByRole('button',{name:'Dark mode'}));expect(options.onClose).toHaveBeenCalledOnce();rerender(<MemoryRouter><ChapterSettingsSheet {...options} hasAnyReflections isDark onToggleTheme={toggle} actualAudioSource="/audio/ayah/7/001001.mp3" assignedSource="/audio/ayah/7/001001.mp3"/></MemoryRouter>);expect(screen.queryByText('No reflection available')).toBeNull();expect(screen.getByText('Hosted here')).toBeTruthy();expect(screen.getByText('/audio/ayah/7/001001.mp3')).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'Light mode'}));expect(toggle).toHaveBeenCalledOnce();expect(options.onClose).toHaveBeenCalledTimes(2);
});
