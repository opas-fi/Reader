import {test,expect} from '@playwright/test';
import {mockAyahMedia} from './ayah-media';
for(const mode of ['chapter','page'])test('Preload handoff retains the overlapping warm file in '+mode,async({page})=>{
 await mockAyahMedia(page);await page.addInitScript(()=>{
  localStorage.clear();localStorage.setItem('lang','en');const elements:HTMLMediaElement[]=[],calls:{id:number;source:string|null}[]=[];
  const create=document.createElement.bind(document);document.createElement=((...args:Parameters<typeof document.createElement>)=>{const node=create(...args);if(node.tagName==='AUDIO')elements.push(node as HTMLAudioElement);return node;}) as typeof document.createElement;
  const load=HTMLMediaElement.prototype.load;HTMLMediaElement.prototype.load=function(){calls.push({id:elements.indexOf(this),source:this.getAttribute('src')});return load.call(this);};
  Object.defineProperty(window,'readerWarmProbe',{value:()=>elements.map((audio,id)=>({id,source:audio.getAttribute('src'),warm:!audio.isConnected&&audio.hasAttribute('src'),loads:calls.filter(c=>c.id===id).length}))});
 });
 await page.goto(mode==='chapter'?'/#/chapter/112?verse=2':'/#/page/604');await expect(page.locator(mode==='chapter'?'.verse-item':'[data-verse]')).toHaveCount(mode==='chapter'?4:15);
 const button=page.locator(mode==='chapter'?'.bp-btn-main':'.page-play-button'),audio=page.locator('audio');await button.click();await expect(button).toHaveText(mode==='chapter'?'⏸':'Ⅱ');
 if(mode==='page'){await expect(audio).toHaveAttribute('src',/001001\.mp3$/);await audio.evaluate(a=>a.dispatchEvent(new Event('ended')));await expect(audio).toHaveAttribute('src',/112001\.mp3$/);await expect(button).toHaveText('Ⅱ');}
 type Warm={id:number;source:string|null;warm:boolean;loads:number};
 const snapshot=()=>page.evaluate(()=>(window as unknown as {readerWarmProbe:()=>Warm[]}).readerWarmProbe());const overlapStem=mode==='chapter'?'112004.mp3':'112003.mp3';
 await expect.poll(async()=>(await snapshot()).filter(a=>a.warm).length).toBe(2);const overlap=(await snapshot()).find(a=>a.warm&&a.source!.endsWith(overlapStem))!;expect(overlap.loads).toBe(1);
 await audio.evaluate(a=>a.dispatchEvent(new Event('ended')));await expect(audio).toHaveAttribute('src',mode==='chapter'?/112003\.mp3$/:/112002\.mp3$/);await expect(button).toHaveText(mode==='chapter'?'⏸':'Ⅱ');
 await expect.poll(async()=>(await snapshot()).some(a=>a.warm&&a.source!.endsWith(mode==='chapter'?'112003.mp3':'112002.mp3'))).toBe(false);
 const after=await snapshot();expect(after.find(a=>a.id===overlap.id)).toEqual(overlap);expect(after.filter(a=>a.warm).length).toBeLessThanOrEqual(2);expect(after.filter(a=>a.warm).length).toBeGreaterThan(0);
 await page.locator('.reader-home-link').click();await expect(page.locator('.chapter-card')).toHaveCount(114);await expect.poll(async()=>(await snapshot()).filter(a=>a.warm).length).toBe(0);
});
