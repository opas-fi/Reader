import {beforeEach,afterEach,expect,it,vi} from 'vitest';
import {render,screen,fireEvent,cleanup,act} from '@testing-library/react';
import ColorPalettePicker from '../components/ColorPalettePicker';
import {colorPaletteSnapshot} from '../hooks/useColorPalette';
import {setLanguage} from '../i18n';

beforeEach(()=>{localStorage.clear();setLanguage('en');});
afterEach(()=>{cleanup();vi.restoreAllMocks();document.documentElement.removeAttribute('data-palette');});
it('defaults to Forest green, restores a saved Classic choice and synchronizes mounted pickers',()=>{
 const {unmount}=render(<><ColorPalettePicker/><ColorPalettePicker/></>);
 expect(document.documentElement.dataset.palette).toBe('current');
 const selects=screen.getAllByRole('combobox',{name:'Colour palette'}) as HTMLSelectElement[];
 expect(selects[0].value).toBe('current');expect(screen.getAllByRole('option',{name:'Forest green'})).toHaveLength(2);
 fireEvent.change(selects[0],{target:{value:'legacy'}});
 expect(localStorage.getItem('colorPalette')).toBe('legacy');expect(selects[1].value).toBe('legacy');expect(document.documentElement.dataset.palette).toBe('legacy');
 unmount();render(<ColorPalettePicker/>);expect((screen.getByRole('combobox') as HTMLSelectElement).value).toBe('legacy');
 act(()=>{localStorage.setItem('colorPalette','current');window.dispatchEvent(new StorageEvent('storage'));});
 expect(document.documentElement.dataset.palette).toBe('current');
});
it('uses a safe default for an unrecognized saved palette without changing light/dark or background preferences',()=>{
 localStorage.setItem('colorPalette','unrecognized');localStorage.setItem('theme','dark');localStorage.setItem('bgPreset','parchment');
 expect(colorPaletteSnapshot()).toBe('current');render(<ColorPalettePicker/>);
 fireEvent.change(screen.getByRole('combobox'),{target:{value:'current'}});
 expect(localStorage.getItem('theme')).toBe('dark');expect(localStorage.getItem('bgPreset')).toBe('parchment');
});
it.each([['fi','Väripaletti','Klassinen vaaleanvihreä'],['ar','لوحة الألوان','الأخضر الفاتح الكلاسيكي']])('localizes palette selection in %s', (lang,label,option)=>{
 setLanguage(lang);render(<ColorPalettePicker/>);expect(screen.getByRole('combobox',{name:label})).toBeTruthy();expect(screen.getByRole('option',{name:option})).toBeTruthy();
});
