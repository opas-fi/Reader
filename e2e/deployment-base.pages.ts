import {readFileSync} from 'node:fs';
import {test,expect} from '@playwright/test';
import {mockAyahMedia} from './ayah-media';
import en from '../src/i18n/en.json' with {type:'json'};
import fi from '../src/i18n/fi.json' with {type:'json'};
import ar from '../src/i18n/ar.json' with {type:'json'};
for(const [language,labels]of Object.entries({en,fi,ar}))test('repository base retains entry, Home, deep links, local audio and preload in '+language,async({page,baseURL})=>{
 await mockAyahMedia(page);await page.addInitScript(language=>{
 const media:HTMLAudioElement[]=[];const create=document.createElement.bind(document);document.createElement=((...args:Parameters<typeof document.createElement>)=>{const node=create(...args);if(node.tagName==='AUDIO')media.push(node as HTMLAudioElement);return node;}) as typeof document.createElement;
 Object.defineProperty(window,'readerWarmUrls',{get:()=>media.filter(a=>!a.isConnected&&a.hasAttribute('src')).map(a=>a.getAttribute('src'))});
 localStorage.clear();localStorage.setItem('lang',language);localStorage.setItem('reciterId','7');},language);
 const catalog=JSON.parse(readFileSync('public/data/metadata/reflection-catalog.json','utf8')) as {languages:Record<string,number[]>};
 const absentReflections=new Set(['en','fi'].filter(language=>!catalog.languages[language].includes(112)).map(language=>new URL('data/reflections/'+language+'/112.json',baseURL).href));
 const failures:string[]=[];page.on('pageerror',error=>failures.push(error.message));page.on('response',response=>{if(response.status()===404&&absentReflections.has(response.url()))return;if(response.url().startsWith(baseURL!)&&response.status()>=400)failures.push(response.status()+':'+response.url());});
 await page.goto('./');await expect(page).toHaveURL(/\/quran-reader\/#\/chapter\/1$/);await expect(page.locator('.verse-item')).toHaveCount(7);await expect(page.locator('audio')).toHaveJSProperty('paused',true);
 await page.getByRole('link',{name:labels.nav.home,exact:true}).click();await expect(page.locator('.chapter-card')).toHaveCount(114);await expect(page).toHaveURL(/\/quran-reader\/#\/home$/);await page.reload();await expect(page.locator('.chapter-card')).toHaveCount(114);
 await page.goto('./#/chapter/112?verse=2');await expect(page.locator('.rbar-verse-jump select')).toHaveValue('2');if(absentReflections.size===2){await expect(page.locator('.verse-reflect')).toHaveCount(4);await expect(page.locator('.verse-reflect:not(:disabled)')).toHaveCount(0);await expect(page.locator('.verse-reflection-row')).toHaveCount(0);}await expect(page.locator('.bp-btn-main')).toBeEnabled();await page.locator('.bp-btn-main').click();await expect(page.locator('audio')).toHaveAttribute('src','/quran-reader/audio/ayah/7/112002.mp3');
 await expect.poll(()=>page.evaluate(()=>(window as unknown as {readerWarmUrls:string[]}).readerWarmUrls)).toContain('/quran-reader/audio/ayah/7/112003.mp3');
 await page.getByRole('link',{name:labels.nav.home,exact:true}).click();await expect(page.locator('audio')).toHaveCount(0);await page.goBack();await expect(page.locator('.rbar-verse-jump select')).toHaveValue('2');
 await page.goto('./#/chapter/112');await expect(page.locator('.bp-btn-main')).toBeEnabled();await page.locator('.bp-btn-main').click();await expect(page.locator('audio')).toHaveAttribute('src','/quran-reader/audio/ayah/7/001001.mp3');await page.locator('audio').evaluate(a=>a.dispatchEvent(new Event('ended')));await expect(page.locator('audio')).toHaveAttribute('src','/quran-reader/audio/ayah/7/112001.mp3');
 await page.goto('./#/page/604?verse=112:2');await expect(page.locator('[data-verse]')).toHaveCount(15);await page.reload();await expect(page.locator('[data-verse]')).toHaveCount(15);await page.getByRole('link',{name:labels.nav.home,exact:true}).click();await expect(page.locator('.chapter-card')).toHaveCount(114);expect(failures).toEqual([]);
});
