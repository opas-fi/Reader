import en from '../src/i18n/en.json' with {type:'json'};
import {test,expect} from '@playwright/test';
// Deliberately no media mocks: verify the browser decodes and advances local MP3s.
for(const reciter of [7,3])for(const [chapter,verse]of [[1,1],[112,2]])test('real local MP3 starts from the Chapter Play button ('+reciter+' '+chapter+':'+verse+')',async({page})=>{
 await page.addInitScript(reciter=>{localStorage.clear();localStorage.setItem('lang','en');localStorage.setItem('reciterId',String(reciter));localStorage.setItem('audioVolume','1');},reciter);
 await page.goto('/#/chapter/'+chapter+'?verse='+verse);const button=page.locator('.bp-btn-main');await expect(button).toBeEnabled();
 const key=String(chapter).padStart(3,'0')+String(verse).padStart(3,'0');const manifest=await(await page.request.get('/ayah-audio-manifest.json')).json();expect(manifest[reciter+'/'+chapter+':'+verse]?.url).toBe('/audio/ayah/'+reciter+'/'+key+'.mp3');
 await button.click();const audio=page.locator('audio');await expect(audio).toHaveAttribute('src','/audio/ayah/'+reciter+'/'+key+'.mp3');
 await expect.poll(()=>audio.evaluate(a=>({time:(a as HTMLAudioElement).currentTime,paused:(a as HTMLAudioElement).paused,error:(a as HTMLAudioElement).error?.code??null})),{timeout:15000}).toMatchObject({paused:false,error:null});
 await expect.poll(()=>audio.evaluate(a=>(a as HTMLAudioElement).currentTime),{timeout:10000}).toBeGreaterThan(.25);await expect(button).toHaveAttribute('aria-label',en.chapter.pause);await button.click();await expect(audio).toHaveJSProperty('paused',true);
});
