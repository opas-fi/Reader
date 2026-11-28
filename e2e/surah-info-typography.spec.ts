import {test,expect} from '@playwright/test';
import en from '../src/i18n/en.json' with {type:'json'};
import fi from '../src/i18n/fi.json' with {type:'json'};

for(const language of ['en','fi'] as const)test(`Surah info typography follows reader text size in ${language}`,async({page},testInfo)=>{
 const labels=language==='fi'?fi:en;
 await page.addInitScript(language=>{localStorage.clear();localStorage.setItem('lang',language);localStorage.setItem('activeTranslations','["en"]');},language);
 if(testInfo.project.name==='mobile')await page.setViewportSize({width:320,height:844});
 await page.goto('/#/chapter/1');await expect(page.locator('.verse-translation').first()).toBeVisible();await expect(page.locator('.surah-info-preview')).toBeVisible();
 const expected=(translation:number)=>Math.max(16,translation*.9);
 const sizes=()=>page.evaluate(()=>{
  const size=(selector:string)=>{const node=document.querySelector(selector);return node?parseFloat(getComputedStyle(node).fontSize):null;};
  const panel=document.querySelector('.surah-info')!;
  return {translation:size('.verse-translation')!,preview:size('.surah-info-preview'),body:size('.surah-info-text'),heading:size('.surah-info-text h2'),source:size('.surah-info-source'),panelFits:panel.scrollWidth<=panel.clientWidth+1,pageFits:document.documentElement.scrollWidth<=innerWidth+1};
 });
 const initial=await sizes();expect(initial.preview).toBeCloseTo(expected(initial.translation),1);expect(initial.preview!).toBeGreaterThanOrEqual(16);expect(initial.preview!).toBeLessThan(initial.translation);expect(initial.panelFits).toBe(true);
 await page.locator('.surah-info-toggle').click();const expanded=await sizes();expect(expanded.body).toBeCloseTo(expected(expanded.translation),1);if(language==='en')expect(expanded.heading!).toBeGreaterThanOrEqual(expanded.body!);expect(expanded.panelFits).toBe(true);
 const changeFont=async(direction:'larger'|'smaller')=>{
  await page.getByRole('button',{name:testInfo.project.name==='mobile'?labels.settings.label:labels.settings.view_settings,exact:true}).click();
  await page.getByRole('button',{name:labels.page_reader[direction],exact:true}).click();
  if(testInfo.project.name==='mobile')await page.getByRole('button',{name:labels.common.close,exact:true}).click();else await page.keyboard.press('Escape');
 };
 await changeFont('larger');await expect.poll(async()=>(await sizes()).body).toBeGreaterThan(expanded.body!);const enlarged=await sizes();expect(enlarged.body).toBeCloseTo(expected(enlarged.translation),1);if(language==='en')expect(enlarged.source!).toBeGreaterThanOrEqual(enlarged.body!*.9-.1);
 await page.locator('.surah-info-toggle').click();const enlargedPreview=await sizes();expect(enlargedPreview.preview).toBeCloseTo(expected(enlargedPreview.translation),1);expect(enlargedPreview.preview!).toBeGreaterThan(initial.preview!);
 await changeFont('smaller');await expect.poll(async()=>(await sizes()).preview).toBeCloseTo(initial.preview!,1);const restored=await sizes();expect(restored.preview).toBeCloseTo(expected(restored.translation),1);expect(restored.panelFits).toBe(true);expect(restored.pageFits).toBe(true);
 await changeFont('smaller');await changeFont('smaller');const minimum=await sizes();expect(minimum.preview).toBeCloseTo(expected(minimum.translation),1);expect(minimum.preview!).toBeGreaterThanOrEqual(16);expect(minimum.panelFits).toBe(true);
});
