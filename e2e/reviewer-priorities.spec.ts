import {test,expect} from '@playwright/test';
import {mockAyahMedia} from './ayah-media';
import en from '../src/i18n/en.json' with {type:'json'};
import fi from '../src/i18n/fi.json' with {type:'json'};
import ar from '../src/i18n/ar.json' with {type:'json'};
for(const [language,labels]of Object.entries({en,fi,ar})){
 test('Unknown reader links recover to the index with keyboard focus in '+language,async({page})=>{
  await page.addInitScript(language=>{localStorage.clear();localStorage.setItem('lang',language);},language);
  for(const route of ['/mistyped','/chapter/1/extra','/page/1/extra']){
   // A hash-only goto keeps the previous document and its sequential focus position.
   // These cases test first Tab on a fresh load, not a synthetic focus reset in an SPA.
   await page.goto('about:blank');
   await page.goto('/#'+route);await expect(page.getByRole('heading',{name:labels.navigation.not_found_title,exact:true})).toBeVisible();await expect(page.locator('.app')).toHaveClass('app home-app');
   await page.keyboard.press('Tab');await expect(page.getByRole('link',{name:labels.a11y.skip_to_content,exact:true})).toBeFocused();await page.keyboard.press('Enter');await expect(page.getByRole('main')).toBeFocused();await expect(page).toHaveURL(new RegExp(route+'$'));
   await page.getByRole('link',{name:labels.navigation.return_to_index,exact:true}).click();await expect(page.locator('.chapter-card')).toHaveCount(114);
  }
 });
 test('Arabic number and diacritic search preserves displayed names in '+language,async({page})=>{
  await page.addInitScript(language=>{localStorage.clear();localStorage.setItem('lang',language);},language);await page.goto('/#/home');await expect(page.locator('.chapter-card')).toHaveCount(114);
  for(const query of ['٢','۲','اَلْبَقَرَةُ']){await page.getByRole('searchbox').fill(query);await expect(page.locator('.chapter-card')).toHaveCount(1);await expect(page.locator('.chapter-card')).toHaveAttribute('href','#/chapter/2');}
  await page.getByRole('searchbox').fill('َُ');await expect(page.locator('.chapter-card')).toHaveCount(0);await page.getByRole('searchbox').clear();await expect(page.locator('.chapter-card')).toHaveCount(114);
 });
 test('Chapter toolbar hit areas meet 44px without shrinking the Surah field in '+language,async({page})=>{
  await page.addInitScript(language=>{localStorage.clear();localStorage.setItem('lang',language);},language);await page.goto('/#/chapter/1');await expect(page.locator('.verse-item')).toHaveCount(7);
  for(const viewport of [{width:320,height:568},{width:390,height:844},{width:844,height:390},{width:820,height:1180},{width:1180,height:820},{width:390,height:844}]){
   await page.setViewportSize(viewport);
   const boxes=await page.locator('.reader-bar .rbar-back,.reader-bar .rbar-ctrl-sm,.reader-bar .rbar-lang').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height).map(r=>({width:r.width,height:r.height,left:r.left,right:r.right})));
   expect(boxes.length).toBeGreaterThan(0);for(const box of boxes){expect(box.width).toBeGreaterThanOrEqual(43.5);expect(box.height).toBeGreaterThanOrEqual(43.5);expect(box.left).toBeGreaterThanOrEqual(-1);expect(box.right).toBeLessThanOrEqual(viewport.width+1);}
   if(viewport.width<=1024)expect((await page.locator('.rbar-surah-select').boundingBox())!.width).toBeGreaterThanOrEqual(120);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width+1);
  }
 });
 for(const mode of ['chapter','page'])for(const reciter of [3,7])test(`${mode} audio Retry preserves verse, reciter and single-play intent (${language}, ${reciter})`,async({page})=>{
  await mockAyahMedia(page);await page.addInitScript(({language,reciter})=>{localStorage.clear();localStorage.setItem('lang',language);localStorage.setItem('reciterId',String(reciter));},{language,reciter});
  await page.goto(mode==='chapter'?'/#/chapter/1?verse=3':'/#/page/1');
  if(mode==='chapter'){await expect(page.locator('.bp-btn-main')).toBeEnabled();await page.locator('#v3 .verse-play').click();}
  else{await page.getByRole('button',{name:labels.verse.actions.replace('{{verse}}','1:3'),exact:true}).click();await page.locator('.page-verse-actions .verse-play').click();}
  const audio=page.locator('audio');await expect(audio).toHaveAttribute('src',/001003\.mp3$/);const source=await audio.getAttribute('src');await expect(page.locator(mode==='chapter'?'.bp-btn-main':'.page-play-button')).toHaveAttribute('aria-label',labels.chapter.pause);
  await audio.dispatchEvent('error');const recovery=page.locator('.playback-recovery');await expect(recovery).toBeVisible();await expect(recovery).toContainText('1:3');await expect(recovery).not.toContainText(/HTTP|Error:|https?:\/\//);
  await recovery.getByRole('button',{name:labels.page_reader.retry,exact:true}).click();await expect(recovery).toHaveCount(0);await expect(audio).toHaveAttribute('src',source!);await expect(page.locator(mode==='chapter'?'.bp-btn-main':'.page-play-button')).toHaveAttribute('aria-label',labels.chapter.pause);
  await audio.dispatchEvent('ended');await expect(page.locator(mode==='chapter'?'.bp-btn-main':'.page-play-button')).toHaveAttribute('aria-label',labels.chapter.listen);await expect(audio).toHaveAttribute('src',source!);
 });
}
