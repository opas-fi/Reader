import {test,expect} from '@playwright/test';
import {mockAyahMedia} from './ayah-media';
test.beforeEach(async({page})=>{await page.addInitScript(()=>{localStorage.clear();localStorage.setItem('lang','en');});});
test('front-page names and search follow the primary translation after returning from the reader',async({page},testInfo)=>{
 await page.goto('/#/chapter/2');await expect(page.locator('.verse-item')).toHaveCount(286);
 const mobile=testInfo.project.name==='mobile';
 if(mobile)await page.getByRole('button',{name:'Reader settings',exact:true}).click();else await page.getByRole('button',{name:'Translation',exact:true}).click();
 await page.locator('[data-translation="primary"]').selectOption('en');
 if(mobile)await page.getByRole('button',{name:'Close',exact:true}).click();else await page.getByRole('button',{name:'Translation',exact:true}).click();
 await page.locator('.rbar-back').click();await expect(page.locator('[href="#/chapter/2"] .chapter-translated')).toHaveText('The Cow');
 await page.locator('[href="#/chapter/2"].chapter-card').click();
 if(mobile)await page.getByRole('button',{name:'Reader settings',exact:true}).click();else await page.getByRole('button',{name:'Translation',exact:true}).click();
 await page.locator('[data-translation="primary"]').selectOption('fi');if(mobile)await page.getByRole('button',{name:'Close',exact:true}).click();else await page.getByRole('button',{name:'Translation',exact:true}).click();
 await page.locator('.rbar-back').click();await expect(page.locator('[href="#/chapter/2"] .chapter-translated')).toHaveText('Lehmän suura');
 await expect(page.locator('.continue-chapter')).toContainText('Lehmän suura');await page.getByRole('searchbox').fill('Lehmän');await expect(page.locator('.chapter-card')).toHaveCount(1);
});
test('skip link preserves a requested verse route, focuses main, and uses the green book favicon',async({page})=>{
 await page.goto('/#/chapter/1?verse=3');await expect(page.locator('.verse-item')).toHaveCount(7);
 const before=page.url();await page.keyboard.press('Tab');await expect(page.locator('.skip-nav')).toBeFocused();await page.keyboard.press('Enter');
 await expect(page.locator('#main-content')).toBeFocused();expect(page.url()).toBe(before);
 const icon=page.locator('link[rel="icon"]');await expect(icon).toHaveAttribute('href',/green-book-2/);
 const response=await page.request.get((await icon.getAttribute('href'))!);expect(response.ok()).toBe(true);expect(await response.text()).toContain('#1a6b3c');
});
test('Page Retry reloads a temporarily unavailable catalog on the same route',async({page})=>{
 let calls=0;await page.route('**/data/chapters.json',route=>++calls===1?route.fulfill({status:503,body:'temporary failure'}):route.continue());
 await page.goto('/#/page/1');await page.getByRole('button',{name:'Retry',exact:true}).click();
 await expect(page.locator('[data-verse]')).toHaveCount(7);expect(calls).toBe(2);await expect(page.locator('body')).not.toContainText('HTTP 503');
});
test('a failed selected Finnish translation recovers without language substitution',async({page})=>{
 let calls=0,recover=false;await page.route('**/data/translations/fi/112.json',route=>{calls++;return recover?route.continue():route.fulfill({status:503,body:'temporary failure'});});
 await page.goto('/#/chapter/112');await expect(page.locator('.verse-item')).toHaveCount(4);
 const retry=page.getByRole('button',{name:'Translation · Retry',exact:true});await expect(retry).toBeVisible();await expect(page.locator('.verse-translation')).toHaveCount(0);
 const failedRequests=calls;recover=true;await retry.click();await expect(page.locator('.verse-translation')).toHaveCount(4);expect(calls).toBeGreaterThan(failedRequests);await expect(retry).toHaveCount(0);
 const finnish=await page.request.get('/data/translations/fi/112.json').then(response=>response.json());await expect(page.locator('.verse-translation').first()).toHaveText(finnish[0].text);
 await expect(page.locator('body')).not.toContainText('HTTP 503');
});
test('reordered translation imports stay under their numbered verses',async({page})=>{
 const rows=await page.request.get('/data/translations/fi/112.json').then(response=>response.json());
 await page.route('**/data/translations/fi/112.json',route=>route.fulfill({json:[...rows].reverse()}));
 await page.goto('/#/chapter/112');await expect(page.locator('.verse-translation')).toHaveCount(4);
 for(const row of rows)await expect(page.locator('#v'+row.number+' .verse-translation')).toHaveText(row.text);
});
for(const language of ['en','fi','ar'])test(`three-digit Page input fits narrow headers in ${language}`,async({page})=>{
 await page.goto('/#/chapter/1');await page.locator('.rbar-lang').selectOption(language);
 await page.evaluate(()=>{window.location.hash='/page/604';});
 const input=page.locator('.page-reader-pagination input');await expect(input).toHaveValue('604');
 for(const width of [320,390,768]){
  await page.setViewportSize({width,height:844});
  const size=await input.evaluate(el=>{
   const style=getComputedStyle(el),rect=el.getBoundingClientRect(),canvas=document.createElement('canvas'),context=canvas.getContext('2d')!;context.font=style.font;
   return {width:rect.width,usable:rect.width-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)-parseFloat(style.borderLeftWidth)-parseFloat(style.borderRightWidth)-18,text:context.measureText((el as HTMLInputElement).value).width,direction:style.direction};
  });
  expect(size.width).toBeGreaterThanOrEqual(75);expect(size.usable).toBeGreaterThanOrEqual(size.text+4);expect(size.direction).toBe('ltr');
  expect(await page.locator('.page-reader-navigation').evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
 }
});


test('stalled audio metadata expires and Retry fetches fresh data without exposing technical errors',async({page})=>{
 await page.clock.install();let calls=0;
 await page.route('**/data/ayah-audio/7/114.json',route=>{calls++;if(calls>1)return route.continue();return;});
 await page.goto('/#/chapter/114');await expect(page.locator('.verse-item')).toHaveCount(6);await expect.poll(()=>calls).toBe(1);
 await page.clock.fastForward(30001);const retry=page.getByRole('button',{name:'Retry',exact:true});await expect(retry).toBeVisible();
 await expect(page.locator('body')).not.toContainText('Resource request timed out');await retry.click();await expect(retry).toHaveCount(0);expect(calls).toBe(2);
 await expect(page.locator('.audio-btn')).toBeEnabled();
});

test('Chapter catalog Retry restores the requested verse, settings and player on the same route',async({page},testInfo)=>{
 await mockAyahMedia(page);let calls=0;
 await page.route('**/data/chapters.json',route=>++calls===1?route.fulfill({status:503,body:'temporary catalog failure'}):route.continue());
 await page.goto('/#/chapter/112?verse=3');await expect(page.locator('.verse-item')).toHaveCount(4);
 const before=page.url();await expect(page.locator('.reader-bar .rbar-back')).toBeVisible();
 await expect(page.locator('body')).not.toContainText('503');await page.getByRole('button',{name:'Retry',exact:true}).click();
 await expect(page.locator('.rbar-surah-select')).toHaveValue('112');await expect(page.locator('.rbar-verse-jump select')).toHaveValue('3');
 await expect(page.locator('.bp-btn-main')).toBeEnabled();expect(page.url()).toBe(before);expect(calls).toBe(2);
 if(testInfo.project.name==='mobile'){
  await page.getByRole('button',{name:'Reader settings',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'Reader settings',exact:true})).toBeVisible();
  await expect(page.getByRole('combobox',{name:'Reciter',exact:true})).toHaveValue('7');
  await page.getByRole('button',{name:'Close',exact:true}).click();
 }else{
  await page.getByRole('button',{name:'Reciter',exact:true}).click();
  await expect(page.getByRole('combobox',{name:'Reciter',exact:true})).toHaveValue('7');
  await page.keyboard.press('Escape');
 }
 await page.locator('.bp-btn-main').click();await expect(page.locator('audio')).toHaveAttribute('src',/112003\.mp3$/);
 await expect(page.locator('.bp-btn-main')).toHaveAttribute('aria-label','Pause audio');
});

test('Chapter catalog completion follows navigation made while the catalog was loading',async({page})=>{
 let release!:()=>void,calls=0;const gate=new Promise<void>(resolve=>release=resolve);
 await page.route('**/data/chapters.json',async route=>{calls++;await gate;await route.continue();});
 await page.goto('/#/chapter/112?verse=3');await expect(page.locator('.verse-item')).toHaveCount(4);
 await expect(page.locator('.reader-bar .rbar-back')).toBeVisible();await expect(page.getByRole('status')).toBeVisible();
 await page.locator('.chapter-nav [href="#/chapter/113"]').click();await expect(page.locator('.verse-item')).toHaveCount(5);
 release();await expect(page.locator('.rbar-surah-select')).toHaveValue('113');await expect(page.locator('.rbar-verse-jump select')).toHaveValue('1');
 await expect(page.locator('.bottom-player')).toBeVisible();expect(calls).toBe(1);
});

test('Page content Retry refetches incomplete Finnish JSON while retaining language and valid cached verses',async({page})=>{
 const rows=await page.request.get('/data/translations/fi/1.json').then(response=>response.json());
 let translations=0,verses=0;
 await page.route('**/data/translations/fi/1.json',route=>route.fulfill({json:++translations===1?rows.slice(0,1):[...rows].reverse()}));
 await page.route('**/data/verses/1.json',route=>{verses++;return route.continue();});
 await page.goto('/#/page/1');await expect(page.locator('[data-verse]')).toHaveCount(7);
 await page.getByRole('button',{name:'Translation',exact:true}).click();const retry=page.getByRole('button',{name:'Retry',exact:true});await expect(retry).toBeVisible();
 await expect(page.locator('body')).not.toContainText('Invalid or incomplete page content');const before=page.url();await retry.click();
 await expect(retry).toHaveCount(0);await expect(page.locator('[data-verse]')).toHaveCount(7);expect(page.url()).toBe(before);expect(translations).toBe(2);expect(verses).toBe(1);
 for(const row of rows)await expect(page.locator('[data-verse="1:'+row.number+'"]')).toContainText(row.text);
 await page.locator('.page-reader-settings > summary').click();await expect(page.getByRole('combobox',{name:'Translation',exact:true})).toHaveValue('fi');await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'Arabic',exact:true}).click();await expect(page.locator('[data-word-position]').first()).toBeVisible();
 await page.getByRole('button',{name:'Translation',exact:true}).click();await expect(page.locator('[data-verse="1:1"]')).toContainText(rows[0].text);expect(translations).toBe(2);expect(verses).toBe(1);
});

test('Page content Retry replaces invalid verse JSON without a tab reload',async({page})=>{
 const rows=await page.request.get('/data/verses/1.json').then(response=>response.json());let calls=0;
 await page.route('**/data/verses/1.json',route=>route.fulfill({json:++calls===1?rows.slice(0,6):[...rows].reverse()}));
 await page.goto('/#/page/1');await page.getByRole('button',{name:'Retry',exact:true}).click();
 await expect(page.locator('[data-verse]')).toHaveCount(7);expect(calls).toBe(2);await expect(page.getByRole('alert')).toHaveCount(0);
 expect(await page.locator('[data-verse]').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('data-verse')))).toEqual(rows.map((row:{key:string})=>row.key));
});
