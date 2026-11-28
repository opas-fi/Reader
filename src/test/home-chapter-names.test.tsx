import {afterEach,expect,it,vi} from 'vitest';
import {cleanup,fireEvent,render,waitFor} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import {readFileSync} from 'node:fs';
import HomePage from '../pages/HomePage';
import {setLanguage} from '../i18n';
import {chapterTranslationName} from '../utils/chapterTranslationName';
import type {Chapter} from '../types';
const chapters=JSON.parse(readFileSync('public/data/chapters.json','utf8')) as Chapter[];
afterEach(()=>{cleanup();localStorage.clear();vi.unstubAllGlobals();});
function open(){vi.stubGlobal('fetch',vi.fn(async()=>new Response(JSON.stringify(chapters))));return render(<MemoryRouter><HomePage/></MemoryRouter>);}
it.each(['fi','fi-legacy'])('uses Finnish source names for %s, including search and Continue reading',async(language)=>{
 setLanguage('en');localStorage.setItem('activeTranslations',JSON.stringify([language,'en']));localStorage.setItem('lastChapterId','2');
 const {container}=open();await waitFor(()=>expect(container.querySelectorAll('.chapter-card')).toHaveLength(114));
 const title=()=>container.querySelector('[href="/chapter/2"] .chapter-translated')?.textContent;
 expect(title()).toBe('Lehmän suura');expect(container.querySelector('.continue-chapter')?.textContent).toContain('Lehmän suura');
 expect(container.querySelector('[href="/chapter/2"] .chapter-transliterated')?.textContent).toBe(chapters[1].nameSimple);
 fireEvent.change(container.querySelector('input[type="search"]')!,{target:{value:'LEHMÄN'}});expect(container.querySelectorAll('.chapter-card')).toHaveLength(1);expect(title()).toBe('Lehmän suura');
 fireEvent.change(container.querySelector('input[type="search"]')!,{target:{value:chapters[1].nameArabic}});expect(container.querySelectorAll('.chapter-card')).toHaveLength(1);
});
it('keeps English titles with English primary, even in a Finnish interface, and updates saved selection',async()=>{
 setLanguage('fi');localStorage.setItem('activeTranslations','["en","fi"]');const {container,rerender}=open();
 await waitFor(()=>expect(container.querySelectorAll('.chapter-card')).toHaveLength(114));
 expect(container.querySelector('[href="/chapter/2"] .chapter-translated')?.textContent).toBe(chapters[1].translatedName);
 localStorage.setItem('activeTranslations','["fi","en"]');rerender(<MemoryRouter><HomePage/></MemoryRouter>);
 expect(container.querySelector('[href="/chapter/2"] .chapter-translated')?.textContent).toBe('Lehmän suura');
});
it('defaults to Finnish and safely retains catalog names for unsupported languages or absent IDs',async()=>{
 localStorage.clear();setLanguage('en');const {container}=open();await waitFor(()=>expect(container.querySelectorAll('.chapter-card')).toHaveLength(114));
 expect(container.querySelector('[href="/chapter/1"] .chapter-translated')?.textContent).toBe('Avauksen suura');
 expect(chapterTranslationName(chapters[0],'sv')).toBe(chapters[0].translatedName);
 expect(chapterTranslationName({...chapters[0],id:999},'fi')).toBe(chapters[0].translatedName);
});
