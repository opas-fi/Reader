import {test,expect} from '@playwright/test';
import {mockAyahMedia} from './ayah-media';
for(const mode of ['chapter','page'])test('Current '+mode+' reader plays verse MP3s without requesting retired chapter assets',async({page})=>{
 await mockAyahMedia(page);
 await page.addInitScript(()=>{localStorage.clear();localStorage.setItem('lang','en');});
 const retired:string[]=[];
 page.on('request',request=>{const path=new URL(request.url()).pathname;if(/^\/data\/(timings|timing-sources)\//.test(path)||['/recording-manifest.json','/audio-inventory.json'].includes(path))retired.push(path);});
 await page.goto(mode==='chapter'?'/#/chapter/112?verse=2':'/#/page/604');
 if(mode==='chapter'){
  await expect(page.locator('.verse-item')).toHaveCount(4);await expect(page.locator('.bp-btn-main')).toBeEnabled();await page.locator('.bp-btn-main').click();
 }else{
  await page.getByRole('button',{name:'Actions for verse 112:2',exact:true}).click();await page.locator('.page-verse-actions .verse-play').click();
 }
 await expect(page.locator('audio')).toHaveAttribute('src',/\/audio\/ayah\/7\/112002\.mp3$/);
 await expect(page.locator('audio')).toHaveAttribute('data-verse-key','112:2');
 expect(retired).toEqual([]);
});
