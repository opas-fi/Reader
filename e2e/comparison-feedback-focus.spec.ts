import {test,expect} from '@playwright/test';
import en from '../src/i18n/en.json' with {type:'json'};
import fi from '../src/i18n/fi.json' with {type:'json'};
import ar from '../src/i18n/ar.json' with {type:'json'};
import {TRANSLATION_LANGUAGES} from '../src/types';
import {clipboardText} from './clipboard-text';

for(const [language,labels]of Object.entries({en,fi,ar})){
 test('Comparison retains both editions, visible names, copy order and reload preferences in '+language,async({page},testInfo)=>{
  await page.addInitScript(language=>{if(!localStorage.getItem('comparison-test-initialized')){localStorage.clear();localStorage.setItem('comparison-test-initialized','yes');localStorage.setItem('lang',language);localStorage.setItem('activeTranslations','["fi","en"]');}},language);
  await page.goto('/#/chapter/112');await expect(page.locator('#v1 .verse-translation')).toHaveCount(2);
  const open=async()=>{if(await page.locator('.rbar-mobile-menu-btn').isVisible())await page.getByRole('button',{name:labels.settings.label,exact:true}).click();else await page.locator('.reader-bar').getByRole('button',{name:labels.chapter.translation,exact:true}).click();};
  const close=async()=>{if(await page.locator('.rbar-mobile-menu-btn').isVisible())await page.getByRole('button',{name:labels.common.close,exact:true}).click();else await page.locator('.reader-bar').getByRole('button',{name:labels.chapter.translation,exact:true}).click();};
  await open();await page.locator('[data-translation="primary"]').selectOption('en');await expect(page.locator('[data-translation="secondary"]')).toHaveValue('fi');await expect(page.locator('.translation-picker input[type=checkbox]')).toBeChecked();await close();
  await expect(page.locator('#v1 .trans-lang-tag')).toHaveText([TRANSLATION_LANGUAGES[2].label,TRANSLATION_LANGUAGES[0].label]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual((await page.evaluate(()=>innerWidth))+1);
  await testInfo.attach('comparison-edition-labels-'+language,{body:await page.screenshot(),contentType:'image/png'});
  await page.reload();await expect(page.locator('#v1 .trans-lang-tag')).toHaveText([TRANSLATION_LANGUAGES[2].label,TRANSLATION_LANGUAGES[0].label]);
  await open();await page.locator('[data-translation="primary"]').selectOption('fi-legacy');await expect(page.locator('[data-translation="secondary"]')).toHaveValue('fi');await close();await expect(page.locator('#v1 .trans-lang-tag')).toHaveText([TRANSLATION_LANGUAGES[1].label,TRANSLATION_LANGUAGES[0].label]);
  await expect(page.locator('#v1 .verse-translation').nth(0)).toHaveAttribute('lang','fi');await expect(page.locator('#v1 .verse-translation').nth(1)).toHaveAttribute('lang','fi');
  const legacy=await (await page.request.get('/data/translations/fi-legacy/112.json')).json(),current=await (await page.request.get('/data/translations/fi/112.json')).json();
  await page.locator('#v1 .copy-trans').click();await expect(page.locator('#v1 [role=status]')).toHaveText(labels.a11y.copy_succeeded);expect(clipboardText(await page.evaluate(()=>navigator.clipboard.readText()))).toBe(clipboardText(legacy.find((v:{number:number})=>v.number===1).text+'\n'+current.find((v:{number:number})=>v.number===1).text));
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual((await page.evaluate(()=>innerWidth))+1);
  await open();await page.locator('.translation-picker input[type=checkbox]').uncheck();await close();await expect(page.locator('#v1 .verse-translation')).toHaveCount(1);await expect(page.locator('#v1 .trans-lang-tag')).toHaveCount(0);
 });
 for(const mode of ['chapter','page']){
  test(`${mode} copy announces success and failure while preserving focus (${language})`,async({page})=>{
   await page.addInitScript(language=>{localStorage.clear();localStorage.setItem('lang',language);},language);await page.goto(mode==='chapter'?'/#/chapter/112':'/#/page/604');
   if(mode==='page')await page.getByRole('button',{name:labels.verse.actions.replace('{{verse}}','112:1'),exact:true}).click();
   const scope=page.locator(mode==='chapter'?'#v1':'.page-verse-actions');const copy=scope.locator('.copy-ar');await copy.focus();await copy.press('Enter');await expect(scope.locator('[role=status]')).toHaveText(labels.a11y.copy_succeeded);await expect(copy).toBeFocused();await expect(copy).toHaveAccessibleName(labels.chapter.copy_arabic);
   await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new DOMException('Test denied','NotAllowedError');}}});});
   await copy.press('Enter');await expect(scope.locator('[role=status]')).toHaveText(labels.a11y.copy_failed);await expect(copy).toBeFocused();await expect(copy).toHaveAccessibleName(labels.chapter.copy_arabic);
  });
  test(`${mode} volume Tab leaves without focus theft; internal Escape returns to trigger (${language})`,async({page})=>{
   await page.addInitScript(language=>{localStorage.clear();localStorage.setItem('lang',language);},language);await page.goto(mode==='chapter'?'/#/chapter/112':'/#/page/604');
   const trigger=page.getByRole('button',{name:labels.audio.volume,exact:true});await trigger.click();await trigger.press('Tab');await expect(page.getByRole('slider')).toBeFocused();await page.keyboard.press('Tab');await expect(page.getByRole('button',{name:labels.audio.mute,exact:true})).toBeFocused();await page.keyboard.press('Tab');await expect(page.locator('.volume-panel')).toHaveCount(0);await expect(trigger).not.toBeFocused();
   const focused=await page.evaluate(()=>document.activeElement?.outerHTML);await page.keyboard.press('Escape');expect(await page.evaluate(()=>document.activeElement?.outerHTML)).toBe(focused);
   await trigger.click();await trigger.press('Tab');await page.keyboard.press('Escape');await expect(trigger).toBeFocused();await expect(page.locator('.volume-panel')).toHaveCount(0);
   await trigger.click();await trigger.press('Shift+Tab');await expect(page.locator('.volume-panel')).toHaveCount(0);await expect(trigger).not.toBeFocused();
  });
 }
}
