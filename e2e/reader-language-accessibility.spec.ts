import {test,expect} from '@playwright/test';
import en from '../src/i18n/en.json' with {type:'json'};
import fi from '../src/i18n/fi.json' with {type:'json'};
import ar from '../src/i18n/ar.json' with {type:'json'};
for(const [language,labels] of Object.entries({en,fi,ar})){
 test('Chapter content language and keyboard transport names ('+language+')',async({page},testInfo)=>{
  await page.addInitScript(language=>{localStorage.clear();localStorage.setItem('lang',language);localStorage.setItem('activeTranslations','["fi-legacy","en"]');localStorage.setItem('reflectionLang','fi');},language);
  await page.route('**/data/reflections/fi/112.json',route=>route.fulfill({json:{'1':'Pohdinnan testiteksti'}}));
  await page.goto('/#/chapter/112');await expect(page.locator('.verse-item')).toHaveCount(4);
  const translations=page.locator('#v1 .verse-translation');await expect(translations.nth(0)).toHaveAttribute('lang','fi');await expect(translations.nth(1)).toHaveAttribute('lang','en');await expect(page.locator('#v1 .verse-arabic')).toHaveAttribute('lang','ar');await expect(page.locator('#v1 .verse-reflection-text')).toHaveAttribute('lang','fi');
  await expect(page.getByRole('link',{name:labels.audio.previous_surah,exact:true})).toHaveAttribute('href','#/chapter/111');await expect(page.getByRole('link',{name:labels.audio.next_surah,exact:true})).toHaveAttribute('href','#/chapter/113');
  const restart=page.locator('.bp-controls > button').first();await expect(restart).toHaveAttribute('aria-label',labels.audio.play_from_start);
  if(testInfo.project.name==='mobile')await expect(restart).toBeHidden();else await expect(restart).toBeVisible();
  const up=page.getByRole('button',{name:labels.audio.scroll_to_controls,exact:true});await up.focus();await up.press('Enter');await expect(up).toBeFocused();
  const volume=page.getByRole('button',{name:labels.audio.volume,exact:true});await volume.focus();await volume.press('Enter');await expect(page.getByRole('slider')).toBeVisible();await page.keyboard.press('Escape');await expect(volume).toBeFocused();
 });
 test('Page translation language and verse-action language ('+language+')',async({page})=>{
  await page.addInitScript(language=>{localStorage.clear();localStorage.setItem('lang',language);},language);await page.goto('/#/page/1');await expect(page.locator('[data-verse]')).toHaveCount(7);
  await expect(page.locator('.mushaf-verses')).toHaveAttribute('lang','ar');await expect(page.locator('.mushaf-verse-number').first()).toHaveAttribute('lang',language);
  await page.getByRole('button',{name:labels.chapter.translation,exact:true}).click();await page.locator('.page-reader-settings > summary').click();
  const select=page.getByRole('combobox',{name:labels.chapter.translation,exact:true});
  for(const [code,contentLanguage] of [['fi-legacy','fi'],['en','en'],['fi','fi']]){await select.selectOption(code);await expect(page.locator('.mushaf-verses')).toHaveAttribute('lang',contentLanguage);}
  await page.keyboard.press('Escape');await expect(page.locator('.mushaf-verse-number').first()).toHaveAttribute('lang',language);
 });
}
