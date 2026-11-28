import {test,expect} from '@playwright/test';

test('Forest green default and softened Classic alternative persist across home and both reading modes',async({page},testInfo)=>{
 await page.addInitScript(()=>{localStorage.clear();localStorage.setItem('lang','en');});
 await page.emulateMedia({colorScheme:'light'});
 await page.goto('/#/home');
 const html=page.locator('html');await expect(html).toHaveAttribute('data-palette','current');
 await page.locator('.home-appearance > summary').click();
 await expect(page.getByRole('combobox',{name:'Colour palette'})).toHaveValue('current');await expect(page.getByRole('option',{name:'Forest green'})).toHaveCount(1);
 expect(await html.evaluate(el=>getComputedStyle(el).getPropertyValue('--nav-bg').trim())).toBe('#1a6b3c');
 await page.getByRole('combobox',{name:'Colour palette'}).selectOption('legacy');
 expect(await html.evaluate(el=>getComputedStyle(el).getPropertyValue('--nav-bg').trim())).toBe('#52665b');
 expect(await html.evaluate(el=>getComputedStyle(el).getPropertyValue('--player-bg').trim())).toBe('#52665b');
 await page.locator('[href="#/chapter/1"].chapter-card').click();await expect(html).toHaveAttribute('data-palette','legacy');
 if(testInfo.project.name==='mobile')await page.getByRole('button',{name:'Reader settings',exact:true}).click();else await page.getByRole('button',{name:'View',exact:true}).click();
 await page.getByRole('combobox',{name:'Colour palette'}).selectOption('current');await expect(html).toHaveAttribute('data-palette','current');
 await page.getByRole('combobox',{name:'Colour palette'}).selectOption('legacy');
 await page.keyboard.press('Escape');
 const cards=page.locator('.verse-item');await expect(cards).toHaveCount(7);
 expect(await cards.nth(0).evaluate(el=>getComputedStyle(el).backgroundColor)).not.toBe(await cards.nth(1).evaluate(el=>getComputedStyle(el).backgroundColor));
 await page.evaluate(()=>{location.hash='/page/1';});
 await expect(page.locator('[data-verse]')).toHaveCount(7);await expect(html).toHaveAttribute('data-palette','legacy');
 await page.locator('.page-reader-settings > summary').click();
 await page.getByRole('combobox',{name:'Colour palette'}).selectOption('current');await expect(html).toHaveAttribute('data-palette','current');
 await page.getByRole('combobox',{name:'Colour palette'}).selectOption('legacy');
 await page.emulateMedia({colorScheme:'dark'});
 expect(await html.evaluate(el=>getComputedStyle(el).getPropertyValue('--nav-bg').trim())).toBe('#27332e');
});
