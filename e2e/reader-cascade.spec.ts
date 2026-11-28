import {test,expect} from '@playwright/test';
import {legacyHeaderMedia} from './fixtures/legacy-header-media';
// Restoring removed lower-specificity rules last gives them their strongest
// cascade position; they must still leave the actual candidate unchanged.
for(const language of ['en','fi','ar'])for(const palette of ['current','legacy'])test('Reader cascade keeps geometry and pixels in '+language+' / '+palette,async({page},testInfo)=>{
 await page.addInitScript(({language,palette})=>{localStorage.clear();localStorage.setItem('lang',language);localStorage.setItem('colorPalette',palette);}, {language,palette});
 await page.goto('/#/chapter/1');await expect(page.locator('.verse-item')).toHaveCount(7);await expect(page.locator('.verse-translation')).toHaveCount(7);await expect(page.locator('.surah-info-preview')).toBeVisible();await expect(page.locator('.bp-btn-main')).toBeEnabled();
 await page.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}'});
 await expect(page.locator('#v1 .verse-reflect')).toBeEnabled();await page.waitForLoadState('networkidle');
 const style=await page.addStyleTag({content:legacyHeaderMedia});
 const geometry=()=>page.evaluate(()=>{
  const selectors=['.reader-bar','.bottom-player','.chapter-content','#v1 .verse-arabic','#v1 .verse-trans-col','.rbar-surah-select','.rbar-verse-jump select','.rbar-right','.rbar-mobile-menu-btn','.rbar-meta-desktop'];
  return selectors.map(selector=>{const element=document.querySelector(selector)!,rect=element.getBoundingClientRect(),css=getComputedStyle(element);return {selector,x:rect.x,y:rect.y,width:rect.width,height:rect.height,display:css.display,position:css.position,fontSize:css.fontSize,direction:css.direction};});
 });
 for(const viewport of [{width:390,height:844},{width:820,height:1180},{width:1280,height:900}]){
  await page.setViewportSize(viewport);await style.evaluate((element,css)=>{element.textContent=css;},legacyHeaderMedia);await page.evaluate(()=>document.fonts.ready);const before=await geometry();const beforeImage=await page.screenshot({path:testInfo.outputPath('before-'+viewport.width+'.png'),animations:'disabled'});
  await style.evaluate((element,css)=>{element.textContent=css;},'');await page.evaluate(()=>document.fonts.ready);const after=await geometry();const afterImage=await page.screenshot({path:testInfo.outputPath('after-'+viewport.width+'.png'),animations:'disabled'});
  await testInfo.attach('before-'+viewport.width,{body:beforeImage,contentType:'image/png'});await testInfo.attach('after-'+viewport.width,{body:afterImage,contentType:'image/png'});
  expect(after).toEqual(before);expect(afterImage.equals(beforeImage)).toBe(true);await expect(page.locator('.reader-bar')).toHaveCount(1);await expect(page.locator('.bottom-player')).toHaveCount(1);
  const arabic=after.find(row=>row.selector==='#v1 .verse-arabic')!,translation=after.find(row=>row.selector==='#v1 .verse-trans-col')!;if(viewport.width>=640){expect(arabic.x).toBeGreaterThanOrEqual(translation.x+translation.width-1);expect(Math.abs(arabic.y-translation.y)).toBeLessThanOrEqual(4); }else expect(translation.y).toBeGreaterThan(arabic.y);
  if(viewport.width<=1024){await page.locator('.rbar-mobile-menu-btn').click();await expect(page.getByRole('dialog')).toBeVisible();const sheet=await page.screenshot({path:testInfo.outputPath('settings-'+viewport.width+'.png'),animations:'disabled'});await testInfo.attach('settings-'+viewport.width,{body:sheet,contentType:'image/png'});await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);}

 }
});
