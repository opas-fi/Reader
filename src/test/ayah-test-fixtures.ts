import {vi} from 'vitest';
import {readFileSync} from 'node:fs';
import {buildAyahAudioManifest} from '../../ayah-audio-manifest';
export function installAyahMedia(){
 const ready=new WeakMap<HTMLMediaElement,number>(),paused=new WeakMap<HTMLMediaElement,boolean>();
 vi.spyOn(HTMLMediaElement.prototype,'readyState','get').mockImplementation(function(this:HTMLMediaElement){return ready.get(this)??0;});
 vi.spyOn(HTMLMediaElement.prototype,'paused','get').mockImplementation(function(this:HTMLMediaElement){return paused.get(this)??true;});
 const load=vi.spyOn(HTMLMediaElement.prototype,'load').mockImplementation(function(this:HTMLMediaElement){this.currentTime=0;ready.set(this,0);});
 const play=vi.spyOn(HTMLMediaElement.prototype,'play').mockImplementation(async function(this:HTMLMediaElement){paused.set(this,false);this.dispatchEvent(new Event('play'));});
 const pause=vi.spyOn(HTMLMediaElement.prototype,'pause').mockImplementation(function(this:HTMLMediaElement){paused.set(this,true);this.dispatchEvent(new Event('pause'));});
 const manifest=buildAyahAudioManifest(process.cwd());
 const fetcher=vi.fn(async(input:string)=>{if(input==='/ayah-audio-manifest.json')return new Response(JSON.stringify(manifest));try{return new Response(readFileSync('public'+input.split('?')[0],'utf8'));}catch{return new Response('',{status:404});}});vi.stubGlobal('fetch',fetcher);
 const metadata=(audio:HTMLAudioElement)=>{ready.set(audio,1);audio.dispatchEvent(new Event('loadedmetadata'));};
 return {load,play,pause,fetcher,metadata};
}
