import fs from 'node:fs';
import path from 'node:path';
import {parseArgs} from 'node:util';
import {chromium,expect} from '@playwright/test';
import {preview} from 'vite';
import {homeScenarios,homeSnapshot,assessHome} from './home-assessment.mjs';
import {sourceManifest,fileManifest,assertIdentity} from './release-identity.mjs';

const root=path.resolve(import.meta.dirname,'..');
const {values}=parseArgs({options:{url:{type:'string'},help:{type:'boolean'}}});
if(values.help){console.log('After npm run build: npm run assess:home [-- --url https://staging.example/]. Default owns a temporary local production preview. Captures 45 Home scenarios and keyboard/appearance evidence, never plays audio. Screenshots still require manual review.');process.exit(0);}
if(values.url&&!['http:','https:'].includes(new URL(values.url).protocol))throw Error('Use an HTTP(S) URL');
const output=path.resolve(root,'../workspace/quran-reader-artifacts/reports/home-assessment/'+new Date().toISOString().replace(/[:.]/g,'-'));
fs.mkdirSync(output,{recursive:true});
const scenarios=homeScenarios();
const report={createdAt:new Date().toISOString(),status:'running',browserExecuted:false,plannedScenarios:scenarios.length,localPreview:!values.url,manualVisualAcceptancePending:true,scope:'Chromium screenshots and numeric geometry; root-font enlargement is a proxy, not browser zoom. Not physical-device, Safari, screen-reader or audible acceptance.',scenarios:[]};
let server,browser;
try{
 report.source=sourceManifest(root);
 if(!values.url){
  if(!fs.existsSync(path.join(root,'dist/index.html')))throw Error('Run npm run build first');
  report.built=fileManifest(path.join(root,'dist'));
  server=await preview({root,preview:{host:'127.0.0.1',port:0,strictPort:true,open:false}});
  report.url='http://127.0.0.1:'+server.httpServer.address().port;
 }else report.url=values.url;
 browser=await chromium.launch();report.browserExecuted=true;report.browserVersion=browser.version();
 for(const scenario of scenarios){
  const record={...scenario,screenshots:[],findings:[],completed:false};report.scenarios.push(record);
  const context=await browser.newContext({viewport:scenario.viewport,colorScheme:scenario.systemDark?'dark':'light',reducedMotion:'reduce'});
  let releasePending=()=>{};
  try{
   const page=await context.newPage();page.setDefaultTimeout(10000);
   await page.addInitScript(s=>{
    localStorage.clear();localStorage.setItem('lang',s.language);localStorage.setItem('theme',s.theme);localStorage.setItem('colorPalette',s.palette);localStorage.setItem('activeTranslations','["fi"]');
    if(['chapter','page'].includes(s.state))localStorage.setItem('readingPosition',JSON.stringify({schemaVersion:1,mode:s.state,chapter:2,verse:50,page:8}));
   },scenario);
   if(scenario.blockFonts)await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//,route=>route.abort());
   if(scenario.state==='pending'){
    const gate=new Promise(resolve=>{releasePending=resolve;});
    await page.route('**/data/chapters.json',async route=>{await gate;await route.continue().catch(()=>{});});
   }
   let failed=['failed','retry'].includes(scenario.state);
   if(failed)await page.route('**/data/chapters.json',route=>failed?route.fulfill({status:503,body:''}):route.continue());
   await page.goto(report.url.replace(/\/$/,'')+'/#/home',{waitUntil:'domcontentloaded'});
   const opener=page.locator('.home-appearance > summary');await expect(opener).toBeVisible();
   if(scenario.state==='pending')await expect(page.locator('[role="status"]')).toBeVisible();
   else if(failed)await expect(page.locator('[role="alert"]')).toBeVisible();
   else await expect(page.locator('.chapter-card')).toHaveCount(114);
   if(scenario.state==='filtered'){await page.getByRole('searchbox').fill('114');await expect(page.locator('.chapter-card')).toHaveCount(1);}
   if(scenario.state==='empty'){await page.getByRole('searchbox').fill('not-a-surah');await expect(page.locator('.chapter-card')).toHaveCount(0);}
   const href=scenario.state==='chapter'?'#/chapter/2?verse=50':scenario.state==='page'?'#/page/8?verse=2:50':'#/chapter/1';
   await expect(page.locator('.home-primary')).toHaveAttribute('href',href);
   await expect(page.locator('html')).toHaveAttribute('lang',scenario.language);
   await expect(page.locator('html')).toHaveAttribute('data-palette',scenario.palette);
   if(scenario.theme==='system')await expect(page.locator('html')).not.toHaveAttribute('data-theme');
   else await expect(page.locator('html')).toHaveAttribute('data-theme',scenario.theme);
   // Wait for font loading with a bounded deadline and record completion rather than concealing it.
   record.fontsReady=await page.evaluate(()=>Promise.race([document.fonts.ready.then(()=>true),new Promise(resolve=>setTimeout(()=>resolve(false),3000))]));
   if(scenario.fontScale)await page.evaluate(scale=>{document.documentElement.style.fontSize=scale*100+'%';},scenario.fontScale);
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const capture=async suffix=>{const filename=scenario.id+'-'+suffix+'.png';await page.screenshot({path:path.join(output,filename)});record.screenshots.push(filename);};
   record.geometry=await page.evaluate(homeSnapshot);record.findings.push(...assessHome(record.geometry));await capture('initial');
   if(!record.fontsReady)record.findings.push({severity:'warning',code:'font-loading-not-settled'});
   await opener.focus();await page.keyboard.press('Enter');await expect(page.locator('.home-appearance')).toHaveAttribute('open','');
   record.appearanceGeometry=await page.evaluate(homeSnapshot);record.findings.push(...assessHome(record.appearanceGeometry));await capture('appearance');
   await page.keyboard.press('Escape');await expect(opener).toBeFocused();await expect(page.locator('.home-appearance')).not.toHaveAttribute('open');
   await capture('keyboard-focus');
   if(scenario.state==='retry'){failed=false;await page.locator('[role="alert"] button').click();await expect(page.locator('.chapter-card')).toHaveCount(114);await expect(page.locator('[role="alert"]')).toHaveCount(0);await capture('recovered');}
   record.completed=true;
  }catch(error){record.findings.push({severity:'error',code:'scenario-failed',detail:String(error)});}
  finally{releasePending();await context.close();}
 }
 assertIdentity(report.source,sourceManifest(root));
 if(report.built)assertIdentity(report.built,fileManifest(path.join(root,'dist')));
 report.status=report.scenarios.some(s=>s.findings.some(f=>f.severity==='error'))?'failed':'completed-awaiting-manual-review';
 if(report.status==='failed')process.exitCode=1;
}catch(error){report.status=report.browserExecuted?'failed':'blocked';report.error=String(error);process.exitCode=1;}
finally{
 try{if(browser)await browser.close();}catch(error){report.cleanupError=String(error);report.status='failed';process.exitCode=1;}
 try{if(server){server.httpServer.closeAllConnections();await new Promise((resolve,reject)=>server.httpServer.close(error=>error?reject(error):resolve()));}}catch(error){report.cleanupError=String(error);report.status='failed';process.exitCode=1;}
 report.completedAt=new Date().toISOString();report.errors=report.scenarios.reduce((n,s)=>n+s.findings.filter(f=>f.severity==='error').length,0);
 fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2));
 fs.writeFileSync(path.join(output,'README.md'),'# Home assessment\n\nStatus: '+report.status+'\n\n'+report.scope+'\n\nScreenshots require human inspection for typography, contrast, hierarchy, focus and native language dropdown behavior. Failed or blocked automation is not manual acceptance.\n\n'+report.scenarios.map(s=>'- '+s.id+': '+s.findings.map(f=>f.code).join(', ')+' '+s.screenshots.map(file=>'['+file+']('+file+')').join(' ')).join('\n')+'\n');
 console.log(JSON.stringify({status:report.status,completed:report.scenarios.filter(s=>s.completed).length,planned:report.plannedScenarios,errors:report.errors,report:path.join(output,'report.json')},null,2));
}
