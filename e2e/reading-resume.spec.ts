import {test,expect} from '@playwright/test';
for(const mode of ['chapter','page']){
 test('Continue restores '+mode+' position after Home and browser reload without autoplay',async({page})=>{
  await page.addInitScript(()=>{if(!sessionStorage.getItem('resume-test-initialized')){localStorage.clear();localStorage.setItem('lang','en');sessionStorage.setItem('resume-test-initialized','1');}});
  await page.goto(mode==='chapter'?'/#/chapter/113?verse=3':'/#/page/604?verse=113:3');
  if(mode==='chapter'){await expect(page.locator('.rbar-verse-jump select')).toHaveValue('3');await page.locator('.rbar-verse-jump select').selectOption('4');}
  else{await expect(page.locator('[data-verse]')).toHaveCount(15);await expect(page.locator('.page-verse-actions')).toHaveCount(0);await page.locator('[data-verse="114:5"] button').click();await expect(page.locator('.page-verse-actions')).toContainText('114:5');}
  const target=mode==='chapter'?'#/chapter/113?verse=4':'#/page/604?verse=114:5';
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('readingPosition')??'null')?.verse)).toBe(mode==='chapter'?4:5);
  await page.locator('.reader-home-link').click();await expect(page.locator('.continue-btn')).toHaveAttribute('href',target);await page.reload();await expect(page.locator('.continue-btn')).toHaveAttribute('href',target);await expect(page.locator('.page-mode-entry')).toHaveAttribute('href','#/page/1');await page.locator('.continue-btn').click();
  if(mode==='chapter')await expect(page.locator('.rbar-verse-jump select')).toHaveValue('4');else{await expect(page.locator('[data-verse]')).toHaveCount(15);await expect(page.locator('.page-verse-actions')).toHaveCount(0);await expect(page.locator('[data-verse="114:5"] button')).toHaveAttribute('aria-pressed','false');}
  await expect.poll(()=>page.locator('audio').evaluateAll(nodes=>nodes.every(a=>(a as HTMLMediaElement).paused))).toBe(true);
 });
}
for(const failure of ['read','write','getter'])test('session resume survives storage '+failure+' denial without autoplay',async({page})=>{
 await page.addInitScript(failure=>{localStorage.clear();localStorage.setItem('lang','en');if(failure==='getter')Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new DOMException('Denied','SecurityError')}});else Object.defineProperty(Storage.prototype,failure==='read'?'getItem':'setItem',{configurable:true,value(){throw new DOMException('Denied','SecurityError')}});},failure);
 await page.goto('/#/chapter/113?verse=3');await expect(page.locator('.rbar-verse-jump select')).toHaveValue('3');await page.locator('.rbar-verse-jump select').selectOption('4');await page.locator('.reader-home-link').click();await expect(page.locator('.continue-btn')).toHaveAttribute('href','#/chapter/113?verse=4');await page.locator('.continue-btn').click();await expect(page.locator('.rbar-verse-jump select')).toHaveValue('4');await expect.poll(()=>page.locator('audio').evaluateAll(nodes=>nodes.every(a=>(a as HTMLMediaElement).paused))).toBe(true);
});
test('manual Chapter scrolling saves a settled visible verse, while automatic reveal does not',async({page})=>{
 await page.addInitScript(()=>{localStorage.clear();localStorage.setItem('lang','en');});await page.goto('/#/chapter/2?verse=1');await expect(page.locator('.verse-item')).toHaveCount(286);
 await page.locator('#v17').scrollIntoViewIfNeeded();await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('readingPosition')??'null')?.verse)).toBe(1);
 const viewport=await page.evaluate(()=>({width:innerWidth,height:innerHeight}));await page.mouse.move(viewport.width/2,viewport.height/2);await page.mouse.wheel(0,400);
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('readingPosition')??'null')?.verse)).toBeGreaterThan(1);
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('readingPosition')!));await page.locator('.reader-home-link').click();await expect(page.locator('.continue-btn')).toHaveAttribute('href','#/chapter/2?verse='+saved.verse);
});
