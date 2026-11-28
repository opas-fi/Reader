import type {Page} from '@playwright/test';
export async function mockAyahMedia(page:Page){
 await page.addInitScript(()=>{
  const clocks=new WeakMap<HTMLMediaElement,number>(),paused=new WeakMap<HTMLMediaElement,boolean>();
  Object.defineProperty(HTMLMediaElement.prototype,'currentTime',{configurable:true,get(){return clocks.get(this)??0;},set(value){clocks.set(this,value);}});
  Object.defineProperty(HTMLMediaElement.prototype,'readyState',{configurable:true,get(){return this.dataset.testMetadata==='yes'?1:0;}});
  Object.defineProperty(HTMLMediaElement.prototype,'duration',{configurable:true,get:()=>200});
  Object.defineProperty(HTMLMediaElement.prototype,'paused',{configurable:true,get(){return paused.get(this)??true;}});
  HTMLMediaElement.prototype.load=function(){clocks.set(this,0);this.dataset.testMetadata='yes';};
  HTMLMediaElement.prototype.play=function(){paused.set(this,false);this.dispatchEvent(new Event('play'));this.dispatchEvent(new Event('playing'));return Promise.resolve();};
  HTMLMediaElement.prototype.pause=function(){paused.set(this,true);this.dispatchEvent(new Event('pause'));};
 });
}
