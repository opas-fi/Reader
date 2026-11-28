import {test,expect} from '@playwright/test';
import en from '../src/i18n/en.json' with {type:'json'};
test('reading mode round trip keeps the selected verse across a multi-Surah page without autoplay',async({page},testInfo)=>{
 await page.addInitScript(()=>{localStorage.clear();localStorage.setItem('lang','en');});
 await page.goto('/#/chapter/113?verse=3');await expect(page.locator('.verse-item')).toHaveCount(5);
 if(testInfo.project.name==='mobile')await page.getByRole('button',{name:en.settings.label,exact:true}).click();
 const pageMode=testInfo.project.name==='mobile'?page.getByRole('dialog').getByRole('link',{name:en.page_reader.title,exact:true}):page.locator('.desktop-reading-mode').getByRole('link',{name:en.page_reader.title,exact:true});
 await expect(pageMode).toHaveAttribute('href','#/page/604?verse=113:3');await pageMode.click();
 await expect(page.locator('[data-verse]')).toHaveCount(15);await expect(page.locator('.page-verse-actions')).toHaveCount(0);await expect(page.locator('[data-verse="113:3"] button')).toHaveAttribute('aria-pressed','false');
 await expect.poll(()=>page.locator('audio').evaluateAll(nodes=>nodes.every(a=>(a as HTMLAudioElement).paused))).toBe(true);
 await page.locator('[data-verse="114:5"] button').click();await expect(page.locator('.page-verse-actions')).toContainText('114:5');
 if(testInfo.project.name==='mobile')await page.locator('.page-reader-settings > summary').click();
 const chapterMode=page.locator(testInfo.project.name==='mobile'?'.mobile-reading-mode':'.desktop-reading-mode').getByRole('link',{name:en.page_reader.chapter_mode,exact:true});
 await expect(chapterMode).toHaveAttribute('href','#/chapter/114?verse=5');await chapterMode.click();await expect(page).toHaveURL(/chapter\/114\?verse=5$/);await expect(page.locator('.verse-item')).toHaveCount(6);
 await expect.poll(()=>page.locator('audio').evaluateAll(nodes=>nodes.every(a=>(a as HTMLAudioElement).paused))).toBe(true);
});
test('direct Page URLs keep the page start when the supplied anchor is invalid',async({page},testInfo)=>{
 await page.addInitScript(()=>{localStorage.clear();localStorage.setItem('lang','en');});await page.goto('/#/page/604?verse=1:1');await expect(page.locator('[data-verse]')).toHaveCount(15);await expect(page.locator('.page-verse-actions')).toHaveCount(0);
 if(testInfo.project.name==='mobile')await page.locator('.page-reader-settings > summary').click();
 await expect(page.locator(testInfo.project.name==='mobile'?'.mobile-reading-mode':'.desktop-reading-mode').getByRole('link',{name:en.page_reader.chapter_mode,exact:true})).toHaveAttribute('href','#/chapter/112?verse=1');
});
