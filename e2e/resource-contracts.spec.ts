import {test,expect} from '@playwright/test';
import {mockAyahMedia} from './ayah-media';
test.beforeEach(async({page})=>{await page.addInitScript(()=>{localStorage.clear();localStorage.setItem('lang','en');});});

test('Resource contracts recover a malformed catalog without exposing technical errors',async({page})=>{
 let calls=0;await page.route('**/data/chapters.json',route=>++calls===1?route.fulfill({json:{wrong:'shape'}}):route.continue());
 await page.goto('/#/home');await page.getByRole('button',{name:'Retry',exact:true}).click();
 await expect(page.locator('.chapter-card')).toHaveCount(114);expect(calls).toBe(2);await expect(page.getByRole('alert')).toHaveCount(0);
 await expect(page.locator('body')).not.toContainText('Invalid reader resource');
});

test('Resource contracts recover invalid Chapter verses without changing the selected verse',async({page})=>{
 let calls=0;await page.route('**/data/verses/112.json',route=>++calls===1?route.fulfill({json:{wrong:'shape'}}):route.continue());
 await page.goto('/#/chapter/112?verse=3');await page.getByRole('button',{name:'Retry',exact:true}).click();
 await expect(page.locator('.verse-item')).toHaveCount(4);await expect(page.locator('.rbar-verse-jump select')).toHaveValue('3');expect(calls).toBe(2);
 await expect(page.locator('.bp-btn-main')).toBeEnabled();await expect(page.locator('body')).not.toContainText('Invalid reader resource');
});

test('Resource contracts keep invalid optional words and reflections safe in both reading modes',async({page})=>{
 await page.route('**/data/words/112.json',route=>route.fulfill({json:{'112:1':{wrong:'shape'}}}));
 await page.route('**/data/reflections/*/*.json',route=>route.fulfill({json:{'1':{wrong:'shape'}}}));
 await page.goto('/#/chapter/112');await expect(page.locator('.verse-item')).toHaveCount(4);await expect(page.locator('#v1 .arabic-word').first()).toBeVisible();
 await expect(page.locator('#v1 .verse-reflect')).toBeDisabled();await expect(page.locator('.verse-reflection-row')).toHaveCount(0);
 await page.evaluate(()=>{location.hash='/page/604';});await expect(page.locator('[data-verse]')).toHaveCount(15);await expect(page.locator('[data-verse="112:1"] .arabic-word').first()).toBeVisible();
 await page.locator('.page-reader-settings > summary').click();await page.getByRole('switch').check();await page.keyboard.press('Escape');
 await expect(page.locator('.page-reflections')).toHaveCount(0);await expect(page.locator('[data-verse]')).toHaveCount(15);await expect(page.locator('body')).not.toContainText('Invalid reader resource');
});

test('Resource contracts reject wrong-verse audio and local paths before playback and allow Retry',async({page})=>{
 await mockAyahMedia(page);let metadata=0,manifests=0;
 const data=await page.request.get('/data/ayah-audio/7/112.json').then(response=>response.json());data.verses[1].audioUrl='https://verses.quran.com/Alafasy/mp3/112003.mp3';
 await page.route('**/data/ayah-audio/7/112.json',route=>++metadata===1?route.fulfill({json:data}):route.continue());
 await page.route('**/ayah-audio-manifest.json',route=>++manifests===1?route.fulfill({json:{'7/112:2':{url:'/audio/ayah/7/112003.mp3',providerUrl:'https://verses.quran.com/Alafasy/mp3/112002.mp3'}}}):route.continue());
 await page.goto('/#/chapter/112?verse=2');const retry=page.getByRole('button',{name:'Retry',exact:true});await expect(retry).toBeVisible();
 await expect(page.locator('audio')).not.toHaveAttribute('src');await retry.click();await expect(retry).toHaveCount(0);await expect(page.locator('.bp-btn-main')).toBeEnabled();
 await page.locator('.bp-btn-main').click();await expect(page.locator('audio')).toHaveAttribute('src',/112002\.mp3$/);await expect(page.locator('.bp-btn-main')).toHaveAttribute('aria-label','Pause audio');expect(metadata).toBe(2);expect(manifests).toBe(2);
});
