import {test,expect} from '@playwright/test';
for(const palette of ['current','legacy'])test('Live system theme synchronizes reader controls, paper and background policy ('+palette+')',async({page},testInfo)=>{
 await page.addInitScript(palette=>{localStorage.clear();localStorage.setItem('lang','en');localStorage.setItem('theme','system');localStorage.setItem('bgPreset','parchment');localStorage.setItem('colorPalette',palette);},palette);
 await page.emulateMedia({colorScheme:'light'});await page.goto('/#/chapter/112');await expect(page.locator('.verse-item')).toHaveCount(4);await expect(page.locator('html')).toHaveAttribute('data-bg','parchment');
 const view=page.getByRole('button',{name:testInfo.project.name==='mobile'?'Reader settings':'View',exact:true});await view.click();await expect(page.locator('.background-note')).toHaveCount(0);
 const lightColor=await page.locator('html').evaluate(el=>getComputedStyle(el).backgroundColor);
 await page.emulateMedia({colorScheme:'dark'});await expect(page.getByRole('button',{name:'Light mode',exact:true})).toBeVisible();await expect(page.locator('.background-note')).toBeVisible();await expect(page.locator('html')).not.toHaveAttribute('data-bg');await expect(page.locator('html')).not.toHaveAttribute('data-theme');await expect(page.locator('html')).toHaveAttribute('data-palette',palette);
 await expect.poll(()=>page.locator('html').evaluate(el=>getComputedStyle(el).backgroundColor)).not.toBe(lightColor);expect(await page.evaluate(()=>localStorage.getItem('bgPreset'))).toBe('parchment');await expect(page).toHaveURL(/#\/chapter\/112$/);
 await page.emulateMedia({colorScheme:'light'});await expect(page.getByRole('button',{name:'Dark mode',exact:true})).toBeVisible();await expect(page.locator('.background-note')).toHaveCount(0);await expect(page.locator('html')).toHaveAttribute('data-bg','parchment');
 await expect.poll(()=>page.locator('html').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(lightColor);await page.keyboard.press('Escape');
 await page.evaluate(()=>{location.hash='/page/1';});await expect(page.locator('[data-verse]')).toHaveCount(7);await page.emulateMedia({colorScheme:'dark'});await expect(page.locator('html')).not.toHaveAttribute('data-bg');await expect(page.locator('html')).toHaveAttribute('data-palette',palette);
});
for(const theme of ['light','dark'])test('Explicit '+theme+' theme ignores live OS changes',async({page})=>{
 await page.addInitScript(theme=>{localStorage.clear();localStorage.setItem('lang','en');localStorage.setItem('theme',theme);localStorage.setItem('bgPreset','sage');},theme);await page.emulateMedia({colorScheme:'light'});await page.goto('/#/home');await expect(page.locator('.chapter-card')).toHaveCount(114);
 await page.locator('.home-appearance > summary').click();const color=await page.locator('html').evaluate(el=>getComputedStyle(el).backgroundColor);
 for(const colorScheme of ['dark','light'] as const){await page.emulateMedia({colorScheme});await expect(page.getByRole('combobox',{name:'Theme',exact:true})).toHaveValue(theme);await expect(page.locator('html')).toHaveAttribute('data-theme',theme);await expect.poll(()=>page.locator('html').evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(color);}
 if(theme==='light')await expect(page.locator('html')).toHaveAttribute('data-bg','sage');else await expect(page.locator('html')).not.toHaveAttribute('data-bg');
});
