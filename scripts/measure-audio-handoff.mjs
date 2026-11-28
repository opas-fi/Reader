import {chromium} from '@playwright/test';
import {parseArgs} from 'node:util';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const {values}=parseArgs({options:{url:{type:'string',default:'http://127.0.0.1:5173'},reciter:{type:'string',default:'7'},chapter:{type:'string',default:'112'},verse:{type:'string',default:'2'},seconds:{type:'string',default:'20'},help:{type:'boolean'}}});
if(values.help){console.log('npm run measure:audio:handoff -- --url http://127.0.0.1:5173 --reciter 7 --chapter 112 --verse 2 --seconds 20');process.exit(0);}
const base=new URL(values.url),reciter=Number(values.reciter),chapter=Number(values.chapter),verse=Number(values.verse),seconds=Number(values.seconds);
if(!['http:','https:'].includes(base.protocol)||![3,7].includes(reciter)||!Number.isInteger(chapter)||chapter<1||chapter>114||!Number.isInteger(verse)||verse<1||!Number.isFinite(seconds)||seconds<5||seconds>60)throw Error('Use HTTP(S), installed reciter 3/7, chapter 1–114, a positive verse and 5–60 seconds.');
const output=fileURLToPath(new URL('../../workspace/quran-reader-artifacts/reports/audio-handoff/',import.meta.url));
// This standalone tool does not own the verification server lifecycle.
try{
 const response=await fetch(base,{signal:AbortSignal.timeout(5000)});
 if(!response.ok)throw Error('HTTP '+response.status);
 await response.body?.cancel();
}catch(error){
 console.error('Cannot reach the app at '+base.href+' ('+String(error)+').');
 console.error('Wait for verify:release to finish. In another terminal run: npm run dev -- --host 127.0.0.1 --port 5173 --strictPort');
 console.error('Keep that server running, then retry this measurement command. If using a different running server, pass --url with its address.');
 process.exit(1);
}
const browser=await chromium.launch();
try{
 const page=await browser.newPage();const network=[];
 page.on('request',request=>{if(/\.mp3(?:\?|$)/i.test(request.url()))network.push({phase:'requested',url:request.url(),at:new Date().toISOString()});});
 page.on('requestfinished',async request=>{if(!/\.mp3(?:\?|$)/i.test(request.url()))return;try{const response=await request.response();network.push({url:request.url(),status:response?.status(),timing:request.timing(),sizes:await request.sizes(),fromServiceWorker:response?.fromServiceWorker()});}catch(error){network.push({url:request.url(),error:String(error)});}});
 page.on('requestfailed',request=>{if(/\.mp3(?:\?|$)/i.test(request.url()))network.push({url:request.url(),failure:request.failure()});});
 await page.addInitScript(({reciter})=>{
  localStorage.clear();localStorage.setItem('lang','en');localStorage.setItem('reciterId',String(reciter));
  const events=[],elements=[],ids=new WeakMap();
  const snapshot=(audio,event)=>{events.push({at:performance.now(),event,id:ids.get(audio),foreground:audio.isConnected,source:audio.currentSrc||audio.src,readyState:audio.readyState,currentTime:audio.currentTime,volume:audio.volume,buffered:Array.from({length:audio.buffered.length},(_,i)=>[audio.buffered.start(i),audio.buffered.end(i)])});};
  const track=audio=>{if(ids.has(audio))return;ids.set(audio,elements.length);elements.push(audio);for(const name of ['loadstart','loadedmetadata','loadeddata','progress','canplay','play','playing','waiting','stalled','ended','emptied','error','pause'])audio.addEventListener(name,()=>snapshot(audio,name));};
  const create=document.createElement.bind(document);document.createElement=function(...args){const node=create(...args);if(node.tagName==='AUDIO')track(node);return node;};
  const load=HTMLMediaElement.prototype.load;HTMLMediaElement.prototype.load=function(){track(this);snapshot(this,'load-called');return load.call(this);};
  Object.defineProperty(window,'readerHandoffMeasurement',{value:{events,snapshot:()=>elements.map(audio=>({id:ids.get(audio),foreground:audio.isConnected,source:audio.getAttribute('src'),readyState:audio.readyState,buffered:Array.from({length:audio.buffered.length},(_,i)=>[audio.buffered.start(i),audio.buffered.end(i)])}))}});
 },{reciter});
 await page.goto(new URL('/#/chapter/'+chapter+'?verse='+verse,base).href);await page.locator('.bp-btn-main').click();
 await page.waitForFunction(()=>{const audio=document.querySelector('audio');return audio&&!audio.paused&&audio.currentTime>0;},null,{timeout:35000});
 await page.waitForTimeout(seconds*1000);
 const media=await page.evaluate(()=>({events:window.readerHandoffMeasurement.events,snapshot:window.readerHandoffMeasurement.snapshot()}));
 await page.locator('.bp-btn-main.playing').count().then(async count=>{if(count)await page.locator('.bp-btn-main').click();});
 const gaps=[];let ended=null;for(const event of media.events){if(!event.foreground)continue;if(event.event==='ended')ended=event;if(event.event==='playing'&&ended){gaps.push({from:ended.source,to:event.source,milliseconds:event.at-ended.at});ended=null;}}
 const report={createdAt:new Date().toISOString(),browser:await browser.version(),url:page.url(),reciter,chapter,verse,seconds,method:'Real Chromium media/network; natural endings; no clock overrides or synthetic ended events. Not an audible acceptance test.',gaps,media,network};
 await mkdir(output,{recursive:true});const file=path.join(output,'handoff-'+reciter+'-'+chapter+'-'+Date.now()+'.json');await writeFile(file,JSON.stringify(report,null,2));console.log(JSON.stringify({report:file,observedGaps:gaps,networkRecords:network.length},null,2));
}finally{await browser.close();}
