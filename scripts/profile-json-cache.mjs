import {chromium} from '@playwright/test';
import {parseArgs} from 'node:util';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const {values}=parseArgs({options:{url:{type:'string',default:'http://127.0.0.1:5173'},chapters:{type:'string',default:'24'},help:{type:'boolean'}}});
if(values.help){console.log('Keep the Vite dev server running, then: npm run profile:cache -- --chapters 24 (range 1–114). Optional --url; requires development source modules.');process.exit(0);}
const base=new URL(values.url),count=Number(values.chapters);if(!['http:','https:'].includes(base.protocol)||!Number.isInteger(count)||count<1||count>114)throw Error('Use an HTTP(S) Vite dev URL and 1–114 chapters.');
try{const response=await fetch(base,{signal:AbortSignal.timeout(5000)});if(!response.ok)throw Error('HTTP '+response.status);await response.body?.cancel();}catch{console.error('Cannot reach '+base.href+'. Wait for verification to finish, then keep this running: npm run dev -- --host 127.0.0.1 --port 5173 --strictPort');process.exit(1);}
const chapters=JSON.parse(await readFile(new URL('../public/data/chapters.json',import.meta.url),'utf8'));
const labels={en:JSON.parse(await readFile(new URL('../src/i18n/en.json',import.meta.url),'utf8')),fi:JSON.parse(await readFile(new URL('../src/i18n/fi.json',import.meta.url),'utf8'))};
const browser=await chromium.launch();
try{
 const context=await browser.newContext(),page=await context.newPage(),cdp=await context.newCDPSession(page);await cdp.send('Performance.enable');
 let resourceModuleUrl;const requests=new Map();page.on('request',request=>{const url=new URL(request.url());if(url.pathname==='/src/hooks/useJsonResource.ts')resourceModuleUrl=url.href;if(/\.json(?:\?|$)/.test(request.url()))requests.set(request.url(),(requests.get(request.url())||0)+1);});
 await page.addInitScript(()=>{localStorage.clear();localStorage.setItem('lang','en');localStorage.setItem('activeTranslations','["fi","fi-legacy"]');localStorage.setItem('reflectionLang','fi');});
 await page.goto(base.href);await page.locator('.chapter-card').first().waitFor();const stages=[];
 const sample=async stage=>{await cdp.send('HeapProfiler.collectGarbage');const metrics=await cdp.send('Performance.getMetrics');if(!resourceModuleUrl)throw Error('A Vite development server is required; the active resource module was not observed.');const cache=await page.evaluate(async url=>{const module=await import(url);return module.jsonCacheSnapshot();},resourceModuleUrl);if(stage==='home'&&cache.entries===0)throw Error('Active app cache was not observed; refusing an empty-module profile.');stages.push({stage,at:new Date().toISOString(),cache,jsHeapUsedBytes:metrics.metrics.find(m=>m.name==='JSHeapUsedSize')?.value,dom:await cdp.send('Memory.getDOMCounters'),jsonRequests:[...requests.values()].reduce((a,b)=>a+b,0)});};
 await sample('home');
 for(let chapter=1;chapter<=count;chapter++){
  await page.evaluate(chapter=>{location.hash='/chapter/'+chapter;},chapter);await page.waitForFunction(total=>document.querySelectorAll('.verse-item').length===total,chapters[chapter-1].versesCount);
  const language=chapter%2?'en':'fi';await page.locator('.reader-bar .rbar-lang').selectOption(language);
  for(const reciter of ['3','7']){await page.getByRole('button',{name:labels[language].settings.reciter,exact:true}).click();await page.getByRole('combobox',{name:labels[language].settings.reciter,exact:true}).selectOption(reciter);await page.waitForFunction(()=>!document.querySelector('.bp-btn-main').disabled);}
  if(chapter%6===0||chapter===count){await sample('chapter-'+chapter+'-both-reciters');const target=[1,50,100,200,300,604][Math.floor((chapter-1)/6)%6];await page.evaluate(target=>{location.hash='/page/'+target;},target);await page.locator('[data-verse]').first().waitFor();await sample('page-'+target);}
 }
 await page.evaluate(()=>{location.hash='/chapter/1';});await page.waitForFunction(()=>document.querySelectorAll('.verse-item').length===7);await page.locator('.verse-translation').first().waitFor();await sample('return-to-chapter-1');
 const report={createdAt:new Date().toISOString(),browser:await browser.version(),url:base.href,chapters:count,scope:'Actual Vite module cache and Chromium post-GC JS heap/DOM; no audio playback. Heap includes app/React/content, not just cache; excludes native media/process memory.',stages,requests:[...requests].map(([url,count])=>({url,count}))};
 const output=fileURLToPath(new URL('../../workspace/quran-reader-artifacts/reports/json-cache/',import.meta.url));await mkdir(output,{recursive:true});const file=path.join(output,'cache-'+Date.now()+'.json');await writeFile(file,JSON.stringify(report,null,2));console.log(JSON.stringify({report:file,stages},null,2));
}finally{await browser.close();}
