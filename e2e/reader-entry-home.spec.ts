import {test,expect} from '@playwright/test';
import {mockAyahMedia} from './ayah-media';
import en from '../src/i18n/en.json' with {type:'json'};
import fi from '../src/i18n/fi.json' with {type:'json'};
import ar from '../src/i18n/ar.json' with {type:'json'};
for(const [language,labels]of Object.entries({en,fi,ar})){
 test('App entry opens Surah 1 and Home stays reachable without a redirect history loop in '+language,async({page})=>{
  await mockAyahMedia(page);await page.addInitScript(language=>{localStorage.clear();localStorage.setItem('lang',language);localStorage.setItem('readingPosition',JSON.stringify({schemaVersion:1,mode:'page',chapter:113,verse:3,page:604}));},language);
  for(const url of ['/','/#/']){
   await page.goto('about:blank');await page.goto(url);await expect(page).toHaveURL(/#\/chapter\/1$/);await expect(page.locator('.verse-item')).toHaveCount(7);await expect(page.locator('audio')).toHaveJSProperty('paused',true);await expect(page.locator('.home-page')).toHaveCount(0);await expect(page.locator('.app-footer')).toHaveCount(0);
   await page.getByRole('link',{name:labels.nav.home,exact:true}).click();await expect(page).toHaveURL(/#\/home$/);await expect(page.locator('.chapter-card')).toHaveCount(114);await expect(page.locator('audio')).toHaveCount(0);
   await page.goBack();await expect(page).toHaveURL(/#\/chapter\/1$/);await expect(page.locator('.verse-item')).toHaveCount(7);
  }
 });
 for(const mode of ['chapter','page'])test(`${mode} Home icon stays accessible through rotation and stops playback (${language})`,async({page})=>{
  await mockAyahMedia(page);await page.addInitScript(language=>{localStorage.clear();localStorage.setItem('lang',language);},language);await page.goto(mode==='chapter'?'/#/chapter/112?verse=2':'/#/page/604');
  const play=page.locator(mode==='chapter'?'.bp-btn-main':'.page-play-button');await expect(play).toBeEnabled();const home=page.getByRole('link',{name:labels.nav.home,exact:true});await expect(home).toHaveAttribute('href','#/home');await expect(home.locator('svg')).toHaveAttribute('aria-hidden','true');
  for(const viewport of [{width:320,height:568},{width:390,height:844},{width:844,height:390},{width:820,height:1180}]){
   await page.setViewportSize(viewport);await expect(home).toBeInViewport({ratio:.99});const r=(await home.boundingBox())!;expect(r.width).toBeGreaterThanOrEqual(44);expect(r.height).toBeGreaterThanOrEqual(44);expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width+1);
   const header=page.locator(mode==='chapter'?'.reader-bar':'.page-reader-navigation'),footer=page.locator(mode==='chapter'?'.bottom-player':'.page-reader-bottom');await expect(header).toBeInViewport();await expect(footer).toBeInViewport();
  }
  await play.click();await expect(play).toHaveAttribute('aria-label',labels.chapter.pause);await home.focus();await home.press('Enter');await expect(page.locator('.chapter-card')).toHaveCount(114);await expect(page.locator('audio')).toHaveCount(0);await expect(page).toHaveURL(/#\/home$/);
 });
}
