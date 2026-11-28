import {test,expect} from '@playwright/test';
import {mockAyahMedia} from './ayah-media';
import en from '../src/i18n/en.json' with {type:'json'};
import fi from '../src/i18n/fi.json' with {type:'json'};

for(const operation of ['read','write','getter'] as const)test(`Preference recovery keeps reading and session choices with ${operation} denied`,async({page},testInfo)=>{
 await mockAyahMedia(page);
 await page.addInitScript(operation=>{
  localStorage.clear();localStorage.setItem('lang','en');
  const denied=()=>{throw new DOMException('Private storage failure',operation==='write'?'QuotaExceededError':'SecurityError');};
  if(operation==='getter')Object.defineProperty(window,'localStorage',{configurable:true,get:denied});
  else Object.defineProperty(Storage.prototype,operation==='read'?'getItem':'setItem',{configurable:true,value:denied});
 },operation);
 const labels=operation==='write'?en:fi;const pageErrors:string[]=[];page.on('pageerror',error=>pageErrors.push(error.message));
 await page.goto('/#/chapter/112');await expect(page.locator('.verse-item')).toHaveCount(4);await expect(page.locator('html')).toHaveAttribute('lang',operation==='write'?'en':'fi');
 if(testInfo.project.name==='mobile')await page.getByRole('button',{name:labels.settings.label,exact:true}).click();
 else await page.getByRole('button',{name:labels.settings.reciter,exact:true}).click();
 await page.getByRole('combobox',{name:labels.settings.reciter,exact:true}).selectOption('3');
 // Selecting a reciter closes the mobile sheet; assert that contract instead
 // of clicking a Close button that has already been unmounted.
 if(testInfo.project.name==='mobile')await expect(page.getByRole('dialog',{name:labels.settings.label,exact:true})).toHaveCount(0);
 await expect(page.locator('.bp-btn-main')).toBeEnabled();await page.locator('.bp-btn-main').click();await expect(page.locator('audio')).toHaveAttribute('src',/001001\.mp3$/);await expect(page.locator('.bp-btn-main')).toHaveAttribute('aria-label',labels.chapter.pause);
 await page.getByRole('button',{name:labels.audio.volume,exact:true}).click();const slider=page.getByRole('slider');await slider.focus();await slider.press('Home');await slider.press('ArrowRight');
 await expect.poll(()=>page.locator('audio').evaluate(audio=>(audio as HTMLAudioElement).volume)).toBe(.01);
 await page.locator('.rbar-back').click();await expect(page.locator('.chapter-card')).toHaveCount(114);await page.locator('.home-appearance > summary').click();await page.locator('.color-palette-picker select').selectOption('legacy');
 await page.locator('.chapter-card[href="#/chapter/112"]').click();await expect(page.locator('.verse-item')).toHaveCount(4);await expect(page.locator('html')).toHaveAttribute('data-palette','legacy');
 await expect.poll(()=>page.locator('audio').evaluate(audio=>(audio as HTMLAudioElement).volume)).toBe(.01);await expect(page.locator('.rbar-choice strong').first()).toContainText('Sudais');
 await expect(page.locator('.reader-recovery')).toHaveCount(0);await expect(page.locator('body')).not.toContainText('Private storage failure');expect(pageErrors).toEqual([]);
});

test('Preference recovery replaces corrupt saved choices with usable defaults',async({page},testInfo)=>{
 await page.addInitScript(()=>{localStorage.clear();for(const [key,value]of Object.entries({lang:'unsupported',theme:'broken',colorPalette:'broken',bgPreset:'broken',fontLevel:'Infinity',reciterId:'999',activeTranslations:'["sv"]',audioVolume:'NaN',reflectionLang:'broken'}))localStorage.setItem(key,value);});
 await page.goto('/#/chapter/112');await expect(page.locator('.verse-item')).toHaveCount(4);await expect(page.locator('html')).toHaveAttribute('lang','fi');await expect(page.locator('html')).toHaveAttribute('data-palette','current');
 await expect(page.locator('html')).not.toHaveAttribute('data-theme');await expect(page.locator('html')).not.toHaveAttribute('data-bg');expect(await page.locator('html').evaluate(html=>(html as HTMLElement).style.getPropertyValue('--arabic-font-size'))).toBe('1.8rem');
 await expect.poll(()=>page.locator('audio').evaluate(audio=>(audio as HTMLAudioElement).volume)).toBe(1);
 if(testInfo.project.name==='mobile')await page.getByRole('button',{name:fi.settings.label,exact:true}).click();else await page.getByRole('button',{name:fi.settings.reciter,exact:true}).click();
 await expect(page.getByRole('combobox',{name:fi.settings.reciter,exact:true})).toHaveValue('7');await expect(page.locator('.reader-recovery')).toHaveCount(0);
});

test('Preference recovery preserves real cross-tab palette synchronization and independent theme/background',async({page,context})=>{
 await page.addInitScript(()=>{localStorage.clear();localStorage.setItem('lang','en');localStorage.setItem('theme','dark');localStorage.setItem('bgPreset','parchment');});
 await page.goto('/#/home');await expect(page.locator('.chapter-card')).toHaveCount(114);const second=await context.newPage();await second.goto('/#/home');await expect(second.locator('.chapter-card')).toHaveCount(114);
 await page.locator('.home-appearance > summary').click();await page.locator('.color-palette-picker select').selectOption('legacy');await expect(second.locator('html')).toHaveAttribute('data-palette','legacy');
 await second.locator('.home-appearance > summary').click();await second.locator('.color-palette-picker select').selectOption('current');await expect(page.locator('html')).toHaveAttribute('data-palette','current');
 expect(await page.evaluate(()=>({theme:localStorage.getItem('theme'),background:localStorage.getItem('bgPreset')}))).toEqual({theme:'dark',background:'parchment'});await second.close();
});

test('Preference recovery retries unexpected render failures and can return to Home without technical details',async({page})=>{
 await page.addInitScript(()=>{
  localStorage.clear();localStorage.setItem('lang','en');const native=window.matchMedia.bind(window);
  const state=window as typeof window&{readerTestRenderFailure:boolean};state.readerTestRenderFailure=true;
  window.matchMedia=query=>{if(state.readerTestRenderFailure&&location.hash.includes('/chapter/'))throw Error('Private renderer details');return native(query);};
 });
 await page.goto('/#/chapter/112');await expect(page.locator('.reader-recovery')).toBeVisible();await expect(page.locator('body')).not.toContainText('Private renderer details');await expect(page.getByRole('button',{name:en.page_reader.retry,exact:true})).toBeFocused();
 await page.evaluate(()=>{(window as typeof window&{readerTestRenderFailure:boolean}).readerTestRenderFailure=false;});await page.getByRole('button',{name:en.page_reader.retry,exact:true}).click();await expect(page.locator('.verse-item')).toHaveCount(4);
 await page.evaluate(()=>{(window as typeof window&{readerTestRenderFailure:boolean}).readerTestRenderFailure=true;location.hash='/chapter/113';});await expect(page.locator('.reader-recovery')).toBeVisible();
 await page.getByRole('link',{name:en.nav.chapters,exact:true}).click();await expect(page.locator('.chapter-card')).toHaveCount(114);await expect(page).toHaveURL(/\/#\/home$/);await expect(page.locator('.reader-recovery')).toHaveCount(0);
});
