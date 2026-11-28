import {test,expect} from '@playwright/test';

const viewportGroups={phones:[{width:320,height:568},{width:390,height:844},{width:640,height:360}],rotation:[{width:414,height:846},{width:846,height:414},{width:414,height:846}],tablets:[{width:820,height:1180},{width:1024,height:768}]};
for(const [group,viewports] of Object.entries(viewportGroups))for(const mode of ['chapter','page'] as const)for(const language of ['en','ar'])test(`Mobile reader frame pins both bars in ${mode} mode (${language}, ${group})`,async({page})=>{
 await page.addInitScript(language=>{localStorage.clear();localStorage.setItem('lang',language);localStorage.setItem('fontLevel','3');},language);
 if(mode==='page')await page.route('**/data/reflections/fi/3.json',route=>route.fulfill({json:{'1':'Layout test reflection. '.repeat(250)}}));
 await page.setViewportSize({width:390,height:844});await page.goto(mode==='chapter'?'/#/chapter/2':'/#/page/50');
 if(mode==='chapter'){
  await expect(page.locator('.verse-item')).toHaveCount(286);await page.locator('.surah-info-toggle').click();await expect(page.locator('.surah-info-body')).toBeVisible();
 }else{
  await expect(page.locator('[data-verse]').first()).toBeVisible();await page.locator('.page-reader-settings > summary').click();await page.getByRole('switch').check();await page.keyboard.press('Escape');await expect(page.locator('.page-reflections')).toBeVisible();
 }
 const pane=page.locator(mode==='chapter'?'.chapter-content':'.mushaf-paper');
 const header=page.locator(mode==='chapter'?'.reader-bar':'.page-reader-navigation');
 const footer=page.locator(mode==='chapter'?'.bottom-player':'.page-reader-bottom');
 const assertFrame=async()=>{
  await expect(header).toBeInViewport({ratio:.99});await expect(footer).toBeInViewport({ratio:.99});
  const bounds=await page.evaluate(mode=>{
   const header=document.querySelector(mode==='chapter'?'.reader-bar':'.page-reader-navigation')!.getBoundingClientRect();
   const footer=document.querySelector(mode==='chapter'?'.bottom-player':'.page-reader-bottom')!.getBoundingClientRect();
   const pane=document.querySelector(mode==='chapter'?'.chapter-content':'.mushaf-paper')!.getBoundingClientRect();
   return {headerTop:header.top,headerBottom:header.bottom,footerTop:footer.top,footerBottom:footer.bottom,paneTop:pane.top,paneBottom:pane.bottom,height:innerHeight,documentHeight:document.documentElement.scrollHeight,windowScroll:scrollY,documentFits:document.documentElement.scrollHeight<=innerHeight+1};
  },mode);
  expect(Math.abs(bounds.headerTop)).toBeLessThanOrEqual(1);expect(Math.abs(bounds.footerBottom-bounds.height)).toBeLessThanOrEqual(1);
  expect(bounds.paneTop).toBeGreaterThanOrEqual(bounds.headerBottom-1);expect(bounds.paneBottom).toBeLessThanOrEqual(bounds.footerTop+1);expect(bounds.windowScroll).toBe(0);expect(bounds.documentFits,JSON.stringify(bounds)).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 };
 for(const viewport of viewports){
  await page.setViewportSize(viewport);
  if(mode==='chapter'){
   await expect(footer).toHaveCSS('position','fixed');
   await expect(page.locator('.rbar-mobile-menu-btn')).toBeVisible();
   const selector=await page.locator('.rbar-surah-select').boundingBox();
   expect(selector!.width).toBeGreaterThanOrEqual(120);
   await expect(page.locator('.rbar-icon-group').first()).toBeHidden();
  }
  await pane.evaluate(el=>{el.scrollTop=0;});await assertFrame();
  expect(await pane.evaluate(el=>el.scrollHeight>el.clientHeight)).toBe(true);await pane.evaluate(el=>{el.scrollTop=300;});await expect.poll(()=>pane.evaluate(el=>el.scrollTop)).toBeGreaterThan(100);await assertFrame();
  await pane.evaluate(el=>{el.scrollTop=el.scrollHeight;});await assertFrame();
  expect(await pane.evaluate(el=>el.scrollHeight-el.clientHeight-el.scrollTop)).toBeLessThanOrEqual(1);
  await page.evaluate(()=>scrollTo(0,500));await assertFrame();
 }
 await pane.evaluate(el=>{el.scrollTop=0;});await pane.focus();await pane.press('PageDown');await expect.poll(()=>pane.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);await assertFrame();
 await expect(page.locator('.app-footer')).toHaveCount(0);
});
