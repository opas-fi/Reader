import en from '../src/i18n/en.json' with {type:'json'};
import fi from '../src/i18n/fi.json' with {type:'json'};
import ar from '../src/i18n/ar.json' with {type:'json'};
import {test,expect} from '@playwright/test';
import {mockAyahMedia} from './ayah-media';
test.beforeEach(async({page})=>{await page.addInitScript(()=>{localStorage.clear();localStorage.setItem('lang','en');Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async(text:string)=>{document.body.dataset.copiedText=text;}}});});});
test('inline reflection follows verse text and missing reflection actions are disabled',async({page},testInfo)=>{
 await page.route('**/data/reflections/fi/4.json',route=>route.fulfill({json:{'1':'   ','2':'Available reflection'}}));
 await page.goto('/#/chapter/4');await expect(page.locator('.verse-item')).toHaveCount(176);
 if(testInfo.project.name==='mobile')await page.getByRole('button',{name:'Reader settings',exact:true}).click();
 else await page.getByRole('button',{name:'Reflect',exact:true}).click();
 await page.getByRole('switch',{name:'Show reflections'}).check();await page.keyboard.press('Escape');
 await expect(page.locator('#v2 .verse-reflection-text')).toHaveText('Available reflection');
 await expect(page.locator('.verse-reflect')).toHaveCount(0);await expect(page.locator('#v1 .verse-reflection-row')).toHaveCount(0);await expect(page.locator('.reflection-empty')).toHaveCount(0);await expect(page.locator('#v1 .copy-reflection')).toHaveCount(0);
 const positions=await page.locator('#v2').evaluate(el=>{const ar=el.querySelector('.verse-arabic')!.getBoundingClientRect(),tr=el.querySelector('.verse-trans-col')!.getBoundingClientRect(),reflection=el.querySelector('.verse-reflection-row')!,actions=el.querySelector('.verse-actions')!;return {textBottom:Math.max(ar.bottom,tr.bottom),reflectionTop:reflection.getBoundingClientRect().top,reflectionBottom:reflection.getBoundingClientRect().bottom,actionsTop:actions.getBoundingClientRect().top,size:parseFloat(getComputedStyle(el.querySelector('.verse-reflection-text')!).fontSize)};});
 expect(positions.reflectionTop).toBeGreaterThanOrEqual(positions.textBottom);expect(positions.actionsTop).toBeGreaterThanOrEqual(positions.reflectionBottom);expect(positions.size).toBeGreaterThanOrEqual(18);
 if(testInfo.project.name==='mobile')await page.getByRole('button',{name:'Reader settings',exact:true}).click();
 else await page.getByRole('button',{name:'Reflect',exact:true}).click();
 await page.getByRole('switch',{name:'Show reflections'}).uncheck();await page.keyboard.press('Escape');
 await expect(page.locator('#v1 .verse-reflect')).toBeDisabled();await expect(page.locator('#v1 .verse-reflect')).toHaveAttribute('title','No reflection available');
 if(testInfo.project.name==='mobile')await page.getByRole('button',{name:'Reader settings',exact:true}).click();
 else await page.getByRole('button',{name:'Translation',exact:true}).click();
 expect(await page.locator('select[data-translation="primary"] option').evaluateAll(options=>options.map(o=>(o as HTMLOptionElement).value))).toEqual(['fi','fi-legacy','en']);
});
for(const [lang,arabic,translation]of [['en','Copy Arabic','Copy translation'],['fi','Kopioi arabia','Kopioi käännös'],['ar','نسخ العربية','نسخ الترجمة']])test(`verse actions localize copy labels in ${lang} and open a per-verse reflection`,async({page})=>{
 await page.goto('/#/chapter/1');await expect(page.locator('.verse-item')).toHaveCount(7);await page.locator('.reader-bar .rbar-lang').selectOption(lang);
 const card=page.locator('#v1'),ar=card.locator('.copy-ar'),tr=card.locator('.copy-trans');await expect(ar).toHaveAttribute('aria-label',arabic);await expect(ar).toHaveAttribute('title',arabic);await expect(tr).toHaveAttribute('title',translation);await expect(card.locator('.verse-actions button:disabled')).toBeDisabled();
 const layout=await card.evaluate(element=>{
  const style=getComputedStyle(element),bounds=element.getBoundingClientRect(),arabic=element.querySelector('.verse-arabic')!,translation=element.querySelector('.verse-trans-col')!;
  return {desktop:matchMedia('(min-width:640px)').matches,arabicTop:arabic.getBoundingClientRect().top,translationTop:translation.getBoundingClientRect().top,arabicLeft:arabic.getBoundingClientRect().left,translationRight:translation.getBoundingClientRect().right,translationSize:parseFloat(getComputedStyle(translation.querySelector('p')!).fontSize),arabicAlign:getComputedStyle(arabic).textAlign,translationAlign:getComputedStyle(translation.querySelector('p')!).textAlign,arabicRight:arabic.getBoundingClientRect().right,contentRight:bounds.right-parseFloat(style.paddingRight)-parseFloat(style.borderRightWidth),translationLeft:translation.getBoundingClientRect().left,contentLeft:bounds.left+parseFloat(style.paddingLeft)+parseFloat(style.borderLeftWidth)};
 });
 if(layout.desktop){expect(Math.abs(layout.arabicTop-layout.translationTop)).toBeLessThan(2);expect(layout.arabicLeft).toBeGreaterThan(layout.translationRight);}else{expect(layout.translationTop).toBeGreaterThan(layout.arabicTop);}expect(layout.translationSize).toBeGreaterThanOrEqual(18);expect(layout.arabicAlign).toBe('right');expect(layout.translationAlign).toBe('left');expect(Math.abs(layout.arabicRight-layout.contentRight)).toBeLessThan(2);expect(Math.abs(layout.translationLeft-layout.contentLeft)).toBeLessThan(2);
 for(const button of [ar,tr]){await expect(button).toBeVisible();const icon=await button.locator('svg').boundingBox(),box=await button.boundingBox();expect(icon?.width).toBeGreaterThanOrEqual(16);expect(icon?.height).toBeGreaterThanOrEqual(16);expect(box?.width).toBeGreaterThanOrEqual(44);expect(await button.evaluate(el=>Number(getComputedStyle(el).opacity))).toBe(1);}
 const verse=await page.request.get('/data/verses/1.json').then(r=>r.json());await ar.click();await expect(page.locator('body')).toHaveAttribute('data-copied-text',verse[0].arabic);await tr.click();expect(await page.locator('body').getAttribute('data-copied-text')).toBeTruthy();
 await card.locator('.verse-actions button').nth(1).click();await expect(page.locator('#v1 .verse-reflection-details')).toBeVisible();await expect(page.getByRole('dialog')).toHaveCount(0);await expect(page.locator('.verse-reflection-details select')).toHaveValue('fi');await expect(page.locator('.verse-details-text')).not.toBeEmpty();await expect(card.locator('.verse-reflect')).toHaveAttribute('aria-expanded','true');const selectStyle=await page.locator('.verse-reflection-details select').evaluate(el=>{const style=getComputedStyle(el);return {color:style.color,background:style.backgroundColor,height:el.getBoundingClientRect().height};});expect(selectStyle.color).not.toBe(selectStyle.background);expect(selectStyle.height).toBeGreaterThanOrEqual(44);await card.locator('.verse-reflect').click();await expect(card.locator('.verse-reflection-details')).toHaveCount(0);await expect(card.locator('.verse-reflect')).toHaveAttribute('aria-expanded','false');await card.locator('.verse-reflect').click();await expect(card.locator('.verse-reflection-details')).toBeVisible();await page.locator('.verse-reflection-heading button').click();await expect(card.locator('.verse-reflect')).toBeFocused();await expect(page.locator('.verse-reflection-details')).toHaveCount(0);
});
test('Page verse selection offers single-verse play without changing the footer row',async({page})=>{
 await mockAyahMedia(page);await page.goto('/#/page/604');await expect(page.locator('[data-verse]')).toHaveCount(15);await page.getByRole('button',{name:'Actions for verse 114:1',exact:true}).click();const tools=page.getByRole('region',{name:'Actions for verse 114:1'});await expect(tools).toBeVisible();await expect(tools.locator('.verse-reflect')).toBeDisabled();await tools.locator('.verse-play').click();const audio=page.locator('audio');await expect(audio).toHaveAttribute('src',/001001\.mp3$/);await expect(page.locator('.page-play-button')).toHaveText('Ⅱ');await audio.evaluate(a=>a.dispatchEvent(new Event('ended')));await expect(audio).toHaveAttribute('src',/114001\.mp3$/);await expect(page.locator('.page-play-button')).toHaveText('Ⅱ');await audio.evaluate(a=>a.dispatchEvent(new Event('ended')));await expect(page.locator('.page-play-button')).toHaveText('▶');await expect(audio).toHaveAttribute('src',/114001\.mp3$/);await tools.getByRole('button',{name:'Close',exact:true}).click();await expect(tools).toHaveCount(0);
});

for(const [language,labels] of Object.entries({en,fi,ar}))test('Page verse playback state follows Basmala, pause and selection ('+language+')',async({page})=>{
 await mockAyahMedia(page);await page.addInitScript(language=>localStorage.setItem('lang',language),language);await page.goto('/#/page/604');await expect(page.locator('[data-verse]')).toHaveCount(15);
 const choose=async(key:string)=>{await page.locator('[data-verse="'+key+'"] .mushaf-verse-number').click();};
 await choose('114:1');const button=page.locator('.page-verse-actions .verse-play'),audio=page.locator('audio');
 await button.click();await expect(audio).toHaveAttribute('src',/001001\.mp3$/);await expect(button).toHaveAttribute('aria-label',labels.chapter.pause);await expect(button).toHaveText('Ⅱ');
 await audio.evaluate(a=>{(a as HTMLAudioElement).currentTime=.2;a.dispatchEvent(new Event('timeupdate'));});await expect(button).toHaveText('Ⅱ');
 await button.click();await expect(button).toHaveText('▶');await button.click();await expect(button).toHaveText('Ⅱ');
 await choose('114:2');await expect(button).toHaveText('▶');await choose('114:1');await expect(button).toHaveText('Ⅱ');
 await audio.evaluate(a=>a.dispatchEvent(new Event('ended')));await expect(audio).toHaveAttribute('src',/114001\.mp3$/);await expect(button).toHaveText('Ⅱ');
 await audio.evaluate(a=>a.dispatchEvent(new Event('ended')));await expect(button).toHaveText('▶');await expect(page.locator('.page-play-button')).toHaveText('▶');
});
