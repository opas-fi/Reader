import {test,expect} from '@playwright/test';
import metadata from '../src/utils/pageMetadata.json' with {type:'json'};
test('Cache eviction preserves Chapter and Page content and safely refetches a distant chapter',async({page})=>{
 await page.addInitScript(()=>{localStorage.clear();localStorage.setItem('lang','en');localStorage.setItem('activeTranslations','["fi","fi-legacy"]');});let firstRequests=0;
 page.on('request',request=>{if(new URL(request.url()).pathname==='/data/verses/1.json')firstRequests++;});
 await page.goto('/#/chapter/1');await expect(page.locator('.verse-item')).toHaveCount(7);
 for(let chapter=2;chapter<=12;chapter++){
  await page.evaluate(chapter=>{location.hash='/chapter/'+chapter;},chapter);await expect(page.locator('.rbar-surah-select')).toHaveValue(String(chapter));await expect(page.locator('.verse-item')).toHaveCount(metadata.counts[chapter-1]);await expect(page.locator('.verse-translation')).toHaveCount(metadata.counts[chapter-1]*2);await expect(page.locator('.bp-btn-main')).toBeEnabled();await expect(page.locator('.surah-info-toggle')).toHaveCount(1);
 }
 await page.evaluate(()=>{location.hash='/page/50';});await expect(page.locator('[data-verse]').first()).toBeVisible();await page.getByRole('button',{name:'Translation',exact:true}).click();await expect(page.locator('.mushaf-verses').first()).toHaveAttribute('lang','fi');
 await page.evaluate(()=>{location.hash='/chapter/1';});await expect(page.locator('.verse-item')).toHaveCount(7);await expect(page.locator('.verse-translation')).toHaveCount(14);expect(firstRequests).toBeGreaterThanOrEqual(2);await expect(page.locator('#v1 .verse-arabic')).not.toBeEmpty();await expect(page.locator('#v1 .verse-translation').first()).not.toBeEmpty();await expect(page.locator('button').filter({hasText:'Retry'})).toHaveCount(0);
 await page.evaluate(()=>{location.hash='/page/1';});await expect(page.locator('[data-verse]')).toHaveCount(7);await expect(page.locator('.page-play-button')).toBeVisible();
});
