import {test,expect} from '@playwright/test';
import {mockAyahMedia} from './ayah-media';
import en from '../src/i18n/en.json' with {type:'json'};
import fi from '../src/i18n/fi.json' with {type:'json'};
import ar from '../src/i18n/ar.json' with {type:'json'};
for(const [language,labels] of Object.entries({en,fi,ar}))for(const mode of ['chapter','page'])test('Audio hosting labels follow the actual source in '+mode+' ('+language+')',async({page},testInfo)=>{
 await mockAyahMedia(page);await page.addInitScript(language=>{localStorage.clear();localStorage.setItem('lang',language);},language);
 await page.route('**/ayah-audio-manifest.json',route=>route.fulfill({json:{'7/112:2':{url:'/audio/ayah/7/112002.mp3',providerUrl:'https://verses.quran.com/Alafasy/mp3/112002.mp3'}}}));
 await page.goto(mode==='chapter'?'/#/chapter/112?verse=2':'/#/page/604');await expect(page.locator(mode==='chapter'?'.verse-item':'[data-verse]')).toHaveCount(mode==='chapter'?4:15);
 if(mode==='page')await page.locator('[data-verse="112:2"] .mushaf-verse-number').click();
 const play=page.locator(mode==='chapter'?'.bp-btn-main':'.page-verse-actions .verse-play');await play.click();await expect(page.locator('audio')).toHaveAttribute('src','/audio/ayah/7/112002.mp3');
 const open=async()=>{if(mode==='page')await page.locator('.page-reader-settings > summary').click();else await page.getByRole('button',{name:testInfo.project.name==='mobile'?labels.settings.label:labels.settings.reciter,exact:true}).click();};
 await open();const badge=page.locator('.audio-badge:visible');await expect(badge).toHaveCount(1);await expect(badge).toHaveText(labels.settings.local);await expect(badge).toHaveAttribute('title',labels.settings.local_audio);
 await page.getByRole('combobox',{name:labels.settings.reciter,exact:true}).selectOption('3');
 if(mode==='page')await page.keyboard.press('Escape');
 await play.click();await expect(page.locator('audio')).toHaveAttribute('src','https://verses.quran.com/Sudais/mp3/112002.mp3');await open();await expect(badge).toHaveCount(1);await expect(badge).toHaveText(labels.settings.cdn);await expect(badge).toHaveAttribute('title',labels.settings.cdn_audio);
});
