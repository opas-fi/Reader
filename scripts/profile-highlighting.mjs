import {chromium} from '@playwright/test';
import {build,preview} from 'vite';
import {parseArgs} from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {instrumentReader,summarizeProfile,measurePlaybackWindow} from './highlighting-profile.mjs';
import {sourceManifest,fileManifest,assertIdentity} from './release-identity.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const {values}=parseArgs({options:{seconds:{type:'string',default:'20'},reciter:{type:'string',default:'7'},reflection:{type:'string',default:'none'},help:{type:'boolean'}}});
if(values.help){console.log('npm run profile:highlighting -- --seconds 20 --reciter 7 --reflection none (none|fi|en). Owns isolated profiling build/preview; real audio/network, desktop and phone. Never replaces dist.');process.exit(0);}
const seconds=Number(values.seconds),reciter=Number(values.reciter);
if(!Number.isInteger(seconds)||seconds<10||seconds>60||![3,7].includes(reciter)||!['none','fi','en'].includes(values.reflection))throw Error('Use seconds 10–60, reciter 3/7 and reflection none/fi/en.');
if(!fs.existsSync(path.join(root,'dist/index.html')))throw Error('Run npm run build first to establish the normal production artifact for identity checks.');
const output=path.resolve(root,'../workspace/quran-reader-artifacts/reports/highlighting/'+new Date().toISOString().replace(/[:.]/g,'-'));
fs.mkdirSync(output,{recursive:true});
const source=sourceManifest(root),production=fileManifest(path.join(root,'dist'));
const report={createdAt:new Date().toISOString(),measurementVersion:2,status:'running',method:'Isolated React production profiling renderer + App Profiler and render counters. Real MP3/media clocks, no timing overrides. Profiling overhead applies; not audible or physical-device acceptance.',settings:{chapter:2,verse:17,reciter,seconds,language:'fi',translation:'fi',reflection:values.reflection,fontLevel:3,palette:'default',cpuThrottle:4},source,production,scenarios:[]};
let server,browser;report.phase='isolated-build';
try{
 const outDir=path.join(output,'build');
 await build({root,resolve:{alias:[{find:/^react-dom\/client$/,replacement:'react-dom/profiling'}]},plugins:[{name:'isolated-reader-profiling',enforce:'pre',transform(code,id){return instrumentReader(code,id.replaceAll('\\','/'));}}],build:{outDir,emptyOutDir:false,minify:false,sourcemap:false}});
 report.profileBuild=fileManifest(outDir);
 server=await preview({root,build:{outDir},preview:{host:'127.0.0.1',port:0,strictPort:true,open:false}});
 const address=server.httpServer.address(),url='http://127.0.0.1:'+address.port;
 report.phase='browser-launch';browser=await chromium.launch();report.phase='measurement';report.browser=browser.version();
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const context=await browser.newContext({viewport});
  try{
   const page=await context.newPage();
   await page.addInitScript(({reciter,reflection})=>{
    localStorage.clear();for(const [k,v]of Object.entries({lang:'fi',reciterId:String(reciter),activeTranslations:'["fi"]',reflectionLang:reflection,fontLevel:'3',theme:'light',colorPalette:'default'}))localStorage.setItem(k,v);
    const data={commits:[],renders:[],frames:[],longTasks:[],highlights:[],scrolls:[]};let recording=false,last=null;
    globalThis.__readerProfile={render(component,key){if(recording)data.renders.push({at:performance.now(),component,key});},commit(args){if(recording)data.commits.push({id:args[0],phase:args[1],actualDuration:args[2],baseDuration:args[3],startTime:args[4],commitTime:args[5]});},start(){recording=true;last=null;},stop(){recording=false;return data;}};
    const frame=at=>{if(recording&&last!==null)data.frames.push(at-last);last=recording?at:null;requestAnimationFrame(frame);};requestAnimationFrame(frame);
    new PerformanceObserver(list=>{if(recording)for(const e of list.getEntries())data.longTasks.push({at:e.startTime,duration:e.duration});}).observe({type:'longtask'});
    document.addEventListener('scroll',e=>{if(recording)data.scrolls.push({at:performance.now(),target:e.target?.className??'document'});},true);
    document.addEventListener('DOMContentLoaded',()=>new MutationObserver(records=>{if(!recording)return;for(const r of records)if(r.type==='attributes'&&r.target.matches('.arabic-word'))data.highlights.push({at:performance.now(),verse:r.target.closest('.verse-item')?.id,position:r.target.getAttribute('data-word-position'),active:r.target.classList.contains('word-active')});}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['class']}));
   },{reciter,reflection:values.reflection});
   const cdp=await context.newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
   await context.tracing.start({screenshots:true,snapshots:true,sources:true});
   await page.goto(url+'/#/chapter/2?verse=17');await page.locator('.verse-item').last().waitFor();
   if(await page.locator('.verse-item').count()!==286)throw Error('Long chapter not fully mounted');
   await page.evaluate(()=>document.fonts.ready);
   await page.locator('#v17 .verse-play').click();
   await page.waitForFunction(()=>{const a=document.querySelector('audio');return a&&!a.paused&&a.currentTime>0;},null,{timeout:45000});
   await page.waitForFunction(()=>document.querySelector('.word-active'),null,{timeout:15000});
   await cdp.send('Tracing.start',{categories:'devtools.timeline,v8,blink.user_timing',transferMode:'ReturnAsStream'});
   await page.evaluate(()=>globalThis.__readerProfile.start());
   await page.locator('.chapter-content').hover();
   const scrollPlayback=await measurePlaybackWindow(seconds,{wait:ms=>page.waitForTimeout(ms),readMedia:()=>page.locator('audio').evaluate(a=>({source:a.currentSrc,time:a.currentTime,paused:a.paused,at:performance.now()})),wheel:()=>page.mouse.wheel(0,250)});
   const data=await page.evaluate(()=>globalThis.__readerProfile.stop());
   const media=await page.locator('audio').evaluate(a=>({source:a.currentSrc,time:a.currentTime,paused:a.paused}));
   const complete=new Promise(resolve=>cdp.once('Tracing.tracingComplete',resolve));await cdp.send('Tracing.end');const {stream}=await complete;
   const traceFile=path.join(output,viewport.width+'-timeline.json');const fd=fs.openSync(traceFile,'w');try{let end=false;while(!end){const chunk=await cdp.send('IO.read',{handle:stream});fs.writeSync(fd,chunk.base64Encoded?Buffer.from(chunk.data,'base64'):chunk.data);end=chunk.eof;}}finally{fs.closeSync(fd);await cdp.send('IO.close',{handle:stream});}
   await context.tracing.stop({path:path.join(output,viewport.width+'-playwright.zip')});
   const summary=summarizeProfile(data);if(!summary.commits.count||!summary.chapterRenders||!summary.highlightChanges)throw Error('Missing commit/render/highlight observations; do not accept this profile');
   report.scenarios.push({viewport,media,scrollPlayback,summary,data,trace:path.basename(traceFile)});
  }finally{await context.close();}
 }
 assertIdentity(source,sourceManifest(root));assertIdentity(production,fileManifest(path.join(root,'dist')));report.status='measured-awaiting-review';
}catch(error){report.status=report.phase==='browser-launch'?'blocked':'failed';report.error=String(error);process.exitCode=1;}
finally{
 try{if(browser)await browser.close();}catch(error){report.browserCleanupError=String(error);report.status='failed';process.exitCode=1;}
 try{if(server){server.httpServer.closeAllConnections();await new Promise((resolve,reject)=>server.httpServer.close(e=>e?reject(e):resolve()));}}catch(error){report.serverCleanupError=String(error);report.status='failed';process.exitCode=1;}
 try{assertIdentity(source,sourceManifest(root));assertIdentity(production,fileManifest(path.join(root,'dist')));report.productionAndSourcePreserved=true;}catch(error){report.identityError=String(error);report.status='failed';process.exitCode=1;}
 report.completedAt=new Date().toISOString();fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,report:path.join(output,'report.json'),summaries:report.scenarios.map(s=>s.summary)},null,2));
}
